<script setup lang="ts">
import { useRouter } from 'vue-router'
import { ScriptInstallerView } from '@flipozo/admin-ui/installer'

const router = useRouter()
</script>

<template>
  <ScriptInstallerView @finish="router.push('/')" />
</template>
