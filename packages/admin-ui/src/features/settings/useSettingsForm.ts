import { ref, shallowReactive, toRef, watch, type Ref } from 'vue'

type DraftValue = string | number | boolean
type RecordKey = () => string | number | undefined

// Compare each primitive to the last server snapshot, including for in-place refreshes.
export function useDraftRecord<T extends Record<string, DraftValue>>(
  source: () => T,
  recordKey?: RecordKey,
) {
  const draft = shallowReactive({ ...source() })
  function reset() {
    Object.assign(draft, source())
  }
  watch(source, (next, previous) => {
    for (const key in next) {
      if (draft[key] === previous[key]) draft[key] = next[key]
    }
  })
  if (recordKey) watch(recordKey, reset)
  return { draft, reset }
}

export function useDraftField<T extends DraftValue>(
  source: () => T,
  recordKey?: RecordKey,
): Ref<T> {
  const { draft } = useDraftRecord(() => ({ value: source() }), recordKey)
  return toRef(draft, 'value') as Ref<T>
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
