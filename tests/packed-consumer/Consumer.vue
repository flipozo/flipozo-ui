<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@flipozo/admin-ui'
import {
  DataTable,
  type DataTableColumn,
  type DataTableQueryState,
} from '@flipozo/admin-ui/data-table'
import { MediaLibraryView, type MediaAsset } from '@flipozo/admin-ui/media-library'
import {
  InstallerShell,
  InstallerRequirementsList,
  InstallerTaskList,
  type InstallerStep,
} from '@flipozo/admin-ui/installer'

const assets = ref<MediaAsset[]>([])
const columns: DataTableColumn<MediaAsset>[] = [{ id: 'name', header: 'File', accessorKey: 'name' }]
const query = ref<DataTableQueryState>()
const destination = ref('')
const step = ref(1)
const steps: InstallerStep[] = [
  { id: 'checks', title: 'Requirements', description: 'Check the server' },
  { id: 'finish', title: 'Install', description: 'Review the results' },
]
function upload(files: File[], folder: string) {
  if (files.length) destination.value = folder
}
</script>

<template>
  <DataTable
    :rows="assets"
    :columns="columns"
    :get-row-id="(row) => row.id"
    mode="server"
    @query-change="query = $event"
  >
    <template #cell-name="{ row }">{{ row.name }}</template>
  </DataTable>
  <MediaLibraryView v-model="assets" @upload="upload">
    <template #asset-actions="{ asset }">{{ asset.name }}</template>
  </MediaLibraryView>
  <InstallerShell v-model:current-step="step" :steps="steps" :progress="step * 50">
    <InstallerRequirementsList v-if="step === 1" :items="[]" />
    <InstallerTaskList v-else :tasks="[]" />
    <template #footer>
      <Button v-if="step === 1" @click="step = 2">Continue</Button>
    </template>
  </InstallerShell>
</template>
