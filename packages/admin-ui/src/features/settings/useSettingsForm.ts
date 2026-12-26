import { nextTick, ref, shallowRef, watch, type Ref } from 'vue'

// Primitive snapshots also detect in-place updates to the parent's model.
export function useDraftField<T extends string | boolean>(source: () => T): Ref<T> {
  const field = shallowRef(source()) as Ref<T>
  watch(source, (next, previous) => {
    if (field.value === previous) field.value = next
  })
  return field
}

export function useSettingsForm(
  props: { saving: boolean; errors: Record<string, string> },
  submit: () => void | (() => void),
) {
  const form = ref<HTMLFormElement>()
  let pending = false
  let onSuccess: (() => void) | undefined

  function save() {
    if (!pending && !props.saving) form.value?.requestSubmit()
  }

  function finish() {
    if (props.saving || !pending) return
    pending = false
    if (!Object.values(props.errors).some(Boolean)) onSuccess?.()
    onSuccess = undefined
  }

  function handleSubmit() {
    if (pending || props.saving || !form.value?.checkValidity()) return
    // Give the parent a render to set saving, including for external actions.
    pending = true
    onSuccess = submit() || undefined
    void nextTick(finish)
  }

  watch(() => props.saving, finish, { flush: 'post' })
  return { form, save, handleSubmit }
}
