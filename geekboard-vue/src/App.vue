<script setup>
// You no longer need to import AuthPage here,
// as Vue Router handles component loading.
</script>

<template>
  <div id="app">
    <header>
      <h1>My Application</h1>
      <nav>
        <router-link to="/">Home</router-link> |
        <router-link to="/login">Login</router-link> |
        <router-link to="/register">Register</router-link> |
        <router-link to="/dashboard">dashboard</router-link> |
        <router-link to="/topics">topics</router-link>
      </nav>
      <hr>
    </header>

    <main>
      <router-view></router-view>
    </main>
  </div>
</template>

<style>
/* ... (existing styles) ... */
nav a {
  margin: 0 10px;
  font-weight: bold;
  color: #2c3e50;
  text-decoration: none;
}
/* Style for the active link */
nav a.router-link-exact-active {
  color: #42b983;
}
</style>