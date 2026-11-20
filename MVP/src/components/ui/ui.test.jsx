import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button, Field, Input, PasswordInput, StatusPill, Tabs } from '.'

describe('Button', () => {
  it('é type="button" por omissão e chama onClick', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Guardar</Button>)
    const button = screen.getByRole('button', { name: 'Guardar' })
    expect(button).toHaveAttribute('type', 'button')
    await userEvent.click(button)
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('fica desativado e ocupado enquanto carrega', () => {
    render(<Button loading>Guardar</Button>)
    const button = screen.getByRole('button', { name: 'Guardar' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
  })
})

describe('Field', () => {
  it('liga label, ajuda e erro ao controlo', () => {
    render(
      <Field label="Valor" error="Indique um valor.">
        <Input />
      </Field>,
    )
    const input = screen.getByLabelText('Valor')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Indique um valor.')
  })
})

describe('PasswordInput', () => {
  it('mostra e oculta a palavra-passe', async () => {
    render(
      <Field label="Palavra-passe">
        <PasswordInput />
      </Field>,
    )
    const input = screen.getByLabelText('Palavra-passe')
    expect(input).toHaveAttribute('type', 'password')

    await userEvent.click(screen.getByRole('button', { name: 'Mostrar palavra-passe' }))
    expect(input).toHaveAttribute('type', 'text')

    await userEvent.click(screen.getByRole('button', { name: 'Ocultar palavra-passe' }))
    expect(input).toHaveAttribute('type', 'password')
  })
})

describe('StatusPill', () => {
  it('traduz o estado do documento', () => {
    render(<StatusPill status="needs_review" />)
    expect(screen.getByText('Por rever')).toBeInTheDocument()
  })

  it('não mostra nada para estados desconhecidos', () => {
    const { container } = render(<StatusPill status="xpto" />)
    expect(container).toBeEmptyDOMElement()
  })
})

describe('Tabs', () => {
  function Example() {
    const [value, setValue] = useState('all')
    return (
      <Tabs
        label="Tipo"
        value={value}
        onChange={setValue}
        items={[
          { value: 'all', label: 'Todos', count: 3 },
          { value: 'invoice', label: 'Faturas', count: 2 },
          { value: 'receipt', label: 'Recibos', count: 1 },
        ]}
      />
    )
  }

  it('seleciona com clique', async () => {
    render(<Example />)
    await userEvent.click(screen.getByRole('tab', { name: /Faturas/ }))
    expect(screen.getByRole('tab', { name: /Faturas/ })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: /Todos/ })).toHaveAttribute('aria-selected', 'false')
  })

  it('navega com as setas do teclado', async () => {
    render(<Example />)
    screen.getByRole('tab', { name: /Todos/ }).focus()
    await userEvent.keyboard('{ArrowLeft}')
    const last = screen.getByRole('tab', { name: /Recibos/ })
    expect(last).toHaveAttribute('aria-selected', 'true')
    expect(last).toHaveFocus()
  })
})
