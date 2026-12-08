'use client'

import { FieldError, FieldLabel, useField } from '@payloadcms/ui'
import type { TextareaFieldClientProps, Validate } from 'payload'
import { useCallback } from 'react'

export function HomeCardTextField({
  field,
  path: fieldPath,
  readOnly,
  validate,
}: TextareaFieldClientProps) {
  const { maxLength = 250, minLength, required } = field
  const validateText = useCallback<Validate<string>>(
    (value, options) =>
      validate
        ? validate(value, {
            ...options,
            name: field.name,
            type: 'textarea',
            maxLength,
            minLength,
            required,
          })
        : true,
    [validate, field.name, maxLength, minLength, required],
  )
  const {
    disabled,
    path,
    setValue,
    showError,
    value = '',
  } = useField<string>({
    potentiallyStalePath: fieldPath,
    validate: validateText,
  })
  const inputId = `field-${path.replace(/\./g, '__')}`
  const counterId = `${inputId}-count`

  return (
    <div className={`field-type textarea${showError ? ' error' : ''}`}>
      <FieldLabel htmlFor={inputId} label={field.label} path={path} required={required} />
      <div className="field-type__wrap">
        <FieldError path={path} showError={showError} />
        <div className="textarea-outer">
          <textarea
            aria-describedby={counterId}
            aria-invalid={showError || undefined}
            disabled={readOnly || disabled}
            id={inputId}
            maxLength={maxLength}
            name={path}
            onChange={(event) => setValue(event.target.value)}
            rows={field.admin?.rows || 4}
            value={value || ''}
          />
        </div>
        <div className="field-description" id={counterId} style={{ marginTop: '0.5rem' }}>
          {(value || '').length} / {maxLength}
        </div>
      </div>
    </div>
  )
}
