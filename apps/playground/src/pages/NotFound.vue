<script setup lang="ts">
import { useRouter } from 'vue-router'
import { Button, EmptyState } from '@flipozo/admin-ui'

const router = useRouter()
</script>

<template>
  <EmptyState
    title="404 — Page not found"
    description="The requested route does not exist in the playground."
  >
    <template #actions>
      <Button @click="router.push('/')">Back to Dashboard</Button>
    </template>
  </EmptyState>
</template>
