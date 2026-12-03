<template>
  <RouterLink to="/">
    <img
      :src="Logo"
      style="margin: -8px 85px 0 0"
      height="44"
      alt="home"
    />
  </RouterLink>
</template>

<script setup>
import Logo from "@/assets/logo.svg"
</script>
