import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  AdminUiProvider,
  Button,
  ConfirmDialog,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  useToast,
} from '@flipozo/admin-ui'

const meta: Meta = {
  title: 'Primitives/Overlays',
  tags: ['autodocs'],
}

export default meta

export const DialogAndSheet: StoryObj = {
  render: () => ({
    components: {
      Button,
      Dialog,
      DialogTrigger,
      DialogContent,
      DialogHeader,
      DialogTitle,
      DialogDescription,
      DialogFooter,
      Sheet,
      SheetContent,
      SheetHeader,
      SheetTitle,
      SheetDescription,
      ConfirmDialog,
    },
    setup() {
      const sheetOpen = ref(false)
      const confirmOpen = ref(false)
      return { sheetOpen, confirmOpen }
    },
    template: `
      <div class="flex flex-wrap gap-3">
        <Dialog>
          <DialogTrigger><Button>Open Dialog</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Profile</DialogTitle>
              <DialogDescription>Update your account details.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button>Save</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Button variant="outline" @click="sheetOpen = true">Open Sheet</Button>
        <Sheet v-model:open="sheetOpen">
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Inspector</SheetTitle>
              <SheetDescription>Side drawer details.</SheetDescription>
            </SheetHeader>
          </SheetContent>
        </Sheet>

        <Button variant="destructive" @click="confirmOpen = true">Confirm Delete</Button>
        <ConfirmDialog
          v-model:open="confirmOpen"
          title="Delete record?"
          description="This action cannot be undone."
          @confirm="confirmOpen = false"
        />
      </div>
    `,
  }),
}

export const MenusTabsAndToasts: StoryObj = {
  render: () => ({
    components: {
      AdminUiProvider,
      Button,
      DropdownMenu,
      DropdownMenuTrigger,
      DropdownMenuContent,
      DropdownMenuItem,
      Popover,
      PopoverTrigger,
      PopoverContent,
      TooltipProvider,
      Tooltip,
      TooltipTrigger,
      TooltipContent,
      Tabs,
      TabsList,
      TabsTrigger,
      TabsContent,
      Accordion,
      AccordionItem,
      AccordionTrigger,
      AccordionContent,
    },
    setup() {
      const config = { appName: 'Storybook', storageKey: 'sb-demo', navigation: [] }
      const ToastDemo = {
        components: { Button },
        setup() {
          const toast = useToast()
          return { toast }
        },
        template: `<Button size="sm" variant="outline" @click="toast.success('Done', 'Toast triggered')">Show Toast</Button>`,
      }
      return { config, ToastDemo }
    },
    template: `
      <AdminUiProvider :config="config">
        <TooltipProvider>
          <div class="space-y-6">
            <div class="flex flex-wrap gap-3">
              <DropdownMenu>
                <DropdownMenuTrigger><Button variant="outline">Menu</Button></DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem>Edit</DropdownMenuItem>
                  <DropdownMenuItem destructive>Delete</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Popover>
                <PopoverTrigger><Button variant="outline">Popover</Button></PopoverTrigger>
                <PopoverContent>Popover content</PopoverContent>
              </Popover>

              <Tooltip>
                <TooltipTrigger><Button variant="outline">Hover Tooltip</Button></TooltipTrigger>
                <TooltipContent>Helpful tooltip</TooltipContent>
              </Tooltip>

              <component :is="ToastDemo" />
            </div>

            <Tabs default-value="tab1" class="max-w-md">
              <TabsList>
                <TabsTrigger value="tab1">General</TabsTrigger>
                <TabsTrigger value="tab2">Security</TabsTrigger>
              </TabsList>
              <TabsContent value="tab1">General settings panel.</TabsContent>
              <TabsContent value="tab2">Security settings panel.</TabsContent>
            </Tabs>

            <Accordion class="max-w-md" default-value="a1">
              <AccordionItem value="a1">
                <AccordionTrigger>First Section</AccordionTrigger>
                <AccordionContent>Accessible accordion content.</AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </TooltipProvider>
      </AdminUiProvider>
    `,
  }),
}
