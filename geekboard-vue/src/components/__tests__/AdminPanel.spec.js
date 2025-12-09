import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createTestingPinia } from '@pinia/testing';
import AdminPanel from '@/components/AdminDashboard.vue'; // Adjust path as needed
import * as apiService from '@/services/apiService.js';
import useAuthStore from '@/stores/auth';

// 1. Mock the API Service methods
// We verify these spies are called later in the tests
vi.mock('@/services/apiService.js', () => ({
    getTopics: vi.fn(),
    getPostTypes: vi.fn(),
    createTopic: vi.fn(),
    updateTopic: vi.fn(),
    deleteTopic: vi.fn(),
    createPostType: vi.fn(),
    updatePostType: vi.fn(),
    deletePostType: vi.fn()
}));

describe('AdminPanel.vue', () => {
    let wrapper;
    let store;

    // Helper to clean up and remount before each test
    const mountComponent = (initialState = {}) => {
        wrapper = mount(AdminPanel, {
            global: {
                plugins: [
                    createTestingPinia({
                        createSpy: vi.fn,
                        initialState: {
                            auth: {
                                user: { role: 'admin', ...initialState.user }, // Default to admin
                                token: 'fake-token',
                                ...initialState
                            }
                        }
                    })
                ]
            }
        });
        store = useAuthStore();
    };

    beforeEach(() => {
        vi.clearAllMocks();
        // Default API mocks to return empty arrays to prevent undefined errors
        apiService.getTopics.mockResolvedValue({ data: [] });
        apiService.getPostTypes.mockResolvedValue({ data: [] });
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    describe('Access Control', () => {
        it('shows loading spinner initially', () => {
            mountComponent();
            // Force loading to stay true for a moment if needed,
            // but typically we check before flushPromises
            expect(wrapper.find('.animate-spin').exists()).toBe(true);
        });

        it('shows "Access Denied" if user is not admin', async () => {
            mountComponent({ user: { role: 'user' } }); // Non-admin user
            await flushPromises();

            expect(wrapper.text()).toContain('Доступ запрещен');
            expect(apiService.getTopics).not.toHaveBeenCalled();
        });

        it('renders admin panel content if user is admin', async () => {
            mountComponent({ user: { role: 'admin' } });
            await flushPromises();

            expect(wrapper.find('h1').text()).toBe('Панель Администратора');
            expect(apiService.getTopics).toHaveBeenCalled();
        });
    });

    describe('Data Rendering', () => {
        it('renders list of topics and post types', async () => {
            // Mock data
            const mockTopics = [{ ID: 1, name: 'VueJS', Name: 'VueJS' }];
            const mockTypes = [{ ID: 10, name: 'Article', Name: 'Article' }];

            apiService.getTopics.mockResolvedValue({ data: mockTopics });
            apiService.getPostTypes.mockResolvedValue({ data: mockTypes });

            mountComponent();
            await flushPromises();

            // Check Topics
            expect(wrapper.text()).toContain('Темы (1)');
            expect(wrapper.text()).toContain('VueJS');

            // Check Post Types
            expect(wrapper.text()).toContain('Типы Постов (1)');
            expect(wrapper.text()).toContain('Article');
        });

        it('displays error message if API fails', async () => {
            apiService.getTopics.mockRejectedValue({ message: 'Server Error' });

            mountComponent();
            await flushPromises();

            expect(wrapper.find('.bg-red-100').text()).toContain('Ошибка загрузки данных');
            expect(wrapper.text()).toContain('Server Error');
        });
    });

    describe('Modal Interactions', () => {
        beforeEach(async () => {
            mountComponent();
            await flushPromises();
        });

        it('opens modal when clicking "Add Topic"', async () => {
            // Find the "Add" button in the Topics section (Blue border section)
            // We target the first button with "+" text or specific classes
            const addButtons = wrapper.findAll('button');
            const addTopicBtn = addButtons.find(b => b.text().includes('Добавить') && b.classes('bg-blue-600'));

            await addTopicBtn.trigger('click');

            expect(wrapper.find('.fixed.inset-0').exists()).toBe(true);
            expect(wrapper.find('h3').text()).toContain('Создать Тему');
        });

        it('validates input before enabling save button', async () => {
            // Open modal
            const addTopicBtn = wrapper.findAll('button').find(b => b.text().includes('Добавить'));
            await addTopicBtn.trigger('click');

            const saveBtn = wrapper.findAll('button').find(b => b.text() === 'Сохранить');
            const input = wrapper.find('input[type="text"]');

            // Initially empty, should be disabled
            expect(saveBtn.element.disabled).toBe(true);

            // Type something
            await input.setValue('New Topic');
            expect(saveBtn.element.disabled).toBe(false);

            // Clear it (whitespace)
            await input.setValue('   ');
            expect(saveBtn.element.disabled).toBe(true);
        });
    });

    describe('CRUD Operations', () => {
        const mockTopic = { ID: 123, name: 'Old Topic', Name: 'Old Topic' };

        beforeEach(async () => {
            // Seed with one item
            apiService.getTopics.mockResolvedValue({ data: [mockTopic] });
            mountComponent();
            await flushPromises();
        });

        it('creates a new Topic', async () => {
            // 1. Open Modal
            const addTopicBtn = wrapper.findAll('button').find(b => b.text().includes('Добавить') && b.classes('bg-blue-600'));
            await addTopicBtn.trigger('click');

            // 2. Fill Input
            const input = wrapper.find('input');
            await input.setValue('New Topic Name');

            // 3. Click Save
            const saveBtn = wrapper.findAll('button').find(b => b.text() === 'Сохранить');
            await saveBtn.trigger('click');

            // 4. Verify API call
            expect(apiService.createTopic).toHaveBeenCalledWith('fake-token', { Name: 'New Topic Name' });

            // 5. Verify data refetched
            expect(apiService.getTopics).toHaveBeenCalledTimes(2); // Initial + After Save
        });

        it('updates an existing Topic', async () => {
            // 1. Click Edit button (pencil icon)
            const editBtn = wrapper.find('button[title="Редактировать"]');
            await editBtn.trigger('click');

            // 2. Check if modal pre-filled (Uses .Name property from handleEditTopic)
            const input = wrapper.find('input');
            expect(input.element.value).toBe('Old Topic');

            // 3. Change value
            await input.setValue('Updated Topic');

            // 4. Click Save
            const saveBtn = wrapper.findAll('button').find(b => b.text() === 'Сохранить');
            await saveBtn.trigger('click');

            // 5. Verify API call
            expect(apiService.updateTopic).toHaveBeenCalledWith('fake-token', 123, { Name: 'Updated Topic' });
        });

        it('deletes a Topic after confirmation', async () => {
            // Mock window.confirm to return true
            const confirmSpy = vi.spyOn(window, 'confirm').mockImplementation(() => true);

            // 1. Click Delete button
            const deleteBtn = wrapper.find('button[title="Удалить"]');
            await deleteBtn.trigger('click');

            // 2. Verify confirm was shown
            expect(confirmSpy).toHaveBeenCalled();

            // 3. Verify API call
            expect(apiService.deleteTopic).toHaveBeenCalledWith('fake-token', 123);

            // 4. Verify refetch
            expect(apiService.getTopics).toHaveBeenCalledTimes(2);
        });

        it('does not delete if confirmation is cancelled', async () => {
            // Mock window.confirm to return false
            vi.spyOn(window, 'confirm').mockImplementation(() => false);

            const deleteBtn = wrapper.find('button[title="Удалить"]');
            await deleteBtn.trigger('click');

            expect(apiService.deleteTopic).not.toHaveBeenCalled();
        });
    });
});