<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { confirmation, settleConfirmation } from '@/lib/feedback'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
} from '@/components/ui/alert-dialog'
</script>
<template>
  <AlertDialog :open="confirmation.open" @update:open="!$event && settleConfirmation(false)">
    <AlertDialogContent>
      <AlertDialogTitle>{{ confirmation.title }}</AlertDialogTitle>
      <AlertDialogDescription>{{ confirmation.message }}</AlertDialogDescription>
      <component
        v-if="confirmation.prompt"
        :is="confirmation.inputType === 'textarea' ? Textarea : Input"
        v-model="confirmation.value"
        :aria-label="confirmation.message"
        :aria-invalid="!!confirmation.error"
      />
      <small v-if="confirmation.error" role="alert">{{ confirmation.error }}</small>
      <AlertDialogFooter>
        <AlertDialogCancel @click="settleConfirmation(false)">{{ confirmation.cancelText }}</AlertDialogCancel>
        <Button type="button" @click="settleConfirmation(true)">{{ confirmation.confirmText }}</Button>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
