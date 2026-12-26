import { ref, shallowRef, watch, type Ref } from 'vue'

// Primitive snapshots also detect in-place updates to the parent's model.
export function useDraftField<T extends string | boolean>(
  source: () => T,
  recordKey?: () => string,
): Ref<T> {
  const field = shallowRef(source()) as Ref<T>
  watch(source, (next, previous) => {
    if (field.value === previous) field.value = next
  })
  if (recordKey)
    watch(recordKey, () => {
      field.value = source()
    })
  return field
}

export function useSettingsForm(
  props: { saving: boolean; errors: Record<string, string> },
  submit: () => void | (() => void),
) {
  const form = ref<HTMLFormElement>()
  const pending = ref(false)
  let onSuccess: (() => void) | undefined

  function save() {
    if (!pending.value && !props.saving) form.value?.requestSubmit()
  }

  function finish() {
    if (props.saving || !pending.value) return
    pending.value = false
    if (!Object.values(props.errors).some(Boolean)) onSuccess?.()
    onSuccess = undefined
  }

  function handleSubmit() {
    if (pending.value || props.saving || !form.value?.checkValidity()) return
    // Give the parent a render to set saving, including for external actions.
    pending.value = true
    onSuccess = submit() || undefined
  }

  watch([pending, () => props.saving], finish, { flush: 'post' })
  return { form, save, handleSubmit }
}
