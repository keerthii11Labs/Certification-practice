import { useState } from 'react'
import { Confirm } from '@/components/Confirm'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { PAPERS, type Mode, type Paper } from '@/quiz'

const MODES = [
  [
    'learn',
    'Learning mode',
    'See green/red feedback and detailed explanations after each answer. No time limit.',
  ],
  ['exam', 'Timed exam', '120 minutes; answers and explanations appear after submitting.'],
]

export function ModeDialog({
  paper,
  onClose,
  onStart,
}: {
  paper: Paper
  onClose: () => void
  onStart: (m: Mode) => void
}) {
  const [mode, setMode] = useState<Mode>('learn')
  return (
    <Confirm
      title={PAPERS[paper]}
      copy="Choose how you want to attempt this mock."
      label="Begin mock"
      onClose={onClose}
      onConfirm={() => onStart(mode)}
    >
      <RadioGroup value={mode} onValueChange={(v) => setMode(v as Mode)}>
        {MODES.map(([value, title, text]) => (
          <label key={value} className="flex cursor-pointer gap-3 rounded-lg border p-3">
            <RadioGroupItem value={value} />
            <span>
              <strong>{title}</strong>
              <span className="block text-sm text-muted">{text}</span>
            </span>
          </label>
        ))}
      </RadioGroup>
    </Confirm>
  )
}
