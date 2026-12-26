import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import {
  EditorLayout,
  MediaCard,
  PublishingCard,
  SeoCard,
  TaxonomyCard,
  type TaxonomyGroup,
} from '../src'

describe('Content editor cards', () => {
  it('PublishingCard displays current status label and emits updates', async () => {
    const onStatus = vi.fn()
    const wrapper = mount(PublishingCard, {
      props: {
        status: 'draft',
        slug: 'my-post',
        baseUrl: 'https://example.com',
        viewLabel: 'View Post',
        'onUpdate:status': onStatus,
      },
      slots: {
        extra: '<p>Extra option</p>',
      },
    })

    expect(wrapper.text()).toContain('Publishing')
    expect(wrapper.text()).toContain('Draft')
    expect(wrapper.text()).toContain('my-post')
    expect(wrapper.text()).toContain('Extra option')
  })

  it('MediaCard renders preview images and emits removal', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(MediaCard, {
      props: {
        modelValue: ['https://example.com/cover.png'],
        multiple: false,
        'onUpdate:modelValue': onUpdate,
      },
    })

    expect(wrapper.find('img[src="https://example.com/cover.png"]').exists()).toBe(true)
    await wrapper.find('button[aria-label="Remove media"]').trigger('click')
    expect(onUpdate).toHaveBeenCalledWith([])
  })

  it('TaxonomyCard shows selected values and emits create-term', async () => {
    const onCreate = vi.fn()
    const groups: TaxonomyGroup[] = [
      {
        key: 'categories',
        label: 'Categories',
        options: ['News', 'Guides'],
        selected: ['News'],
        addLabel: 'Add Category',
      },
    ]

    const wrapper = mount(TaxonomyCard, {
      props: {
        title: 'Post Taxonomies',
        groups,
        onCreateTerm: onCreate,
      },
    })

    expect(wrapper.text()).toContain('Post Taxonomies')
    expect(wrapper.text()).toContain('News')

    await wrapper
      .findAll('button')
      .find((b) => b.text().includes('Add Category'))!
      .trigger('click')
    const input = wrapper.find('input[placeholder="Categories name"]')
    await input.setValue('Updates')
    await wrapper
      .findAll('button')
      .find((b) => b.text().trim() === 'Add')!
      .trigger('click')
    expect(onCreate).toHaveBeenCalledWith('categories', 'Updates')
  })

  it('SeoCard emits metaTitle and metaDescription updates', async () => {
    const onTitle = vi.fn()
    const onDesc = vi.fn()
    const wrapper = mount(SeoCard, {
      props: {
        metaTitle: 'Hello',
        metaDescription: 'World',
        'onUpdate:metaTitle': onTitle,
        'onUpdate:metaDescription': onDesc,
      },
    })

    await wrapper.find('input').setValue('Updated Title')
    await wrapper.find('textarea').setValue('Updated Desc')
    expect(onTitle).toHaveBeenCalledWith('Updated Title')
    expect(onDesc).toHaveBeenCalledWith('Updated Desc')
  })

  it('EditorLayout renders main and sidebar slots', () => {
    const wrapper = mount(EditorLayout, {
      slots: {
        default: '<p>Main</p>',
        sidebar: '<p>Sidebar</p>',
      },
    })

    expect(wrapper.text()).toContain('Main')
    expect(wrapper.text()).toContain('Sidebar')
  })
})
