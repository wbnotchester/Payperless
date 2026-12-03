import { useState } from 'react'
import emailjs from '@emailjs/browser'
import { CircleCheck, Clock, Mail, MapPin, Phone, Send } from 'lucide-react'
import { Link } from 'react-router-dom'

import Button from '../components/Button.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import { COMPANY } from '../data/site.js'
import './ContactSection.css'

const EMPTY = { name: '', email: '', profile: '', subject: '', message: '', consent: false }

export default function ContactSection({ initialState = 'default', headingAs = 'h2' }) {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState(initialState === 'error' ? demoErrors() : {})
  const [status, setStatus] = useState(initialState === 'sent' ? 'sent' : 'idle')
  const [submitError, setSubmitError] = useState('')

  function update(field, value) {
    setValues((v) => ({ ...v, [field]: value }))
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }))
    if (submitError) setSubmitError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    const { VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, VITE_EMAILJS_PUBLIC_KEY } = import.meta.env
    if (!VITE_EMAILJS_SERVICE_ID || !VITE_EMAILJS_TEMPLATE_ID || !VITE_EMAILJS_PUBLIC_KEY) {
      setSubmitError('O formulário de contacto não está configurado. Contacte-nos diretamente por email.')
      setStatus('error')
      return
    }

    setStatus('sending')
    setSubmitError('')
    try {
      await emailjs.send(
        VITE_EMAILJS_SERVICE_ID,
        VITE_EMAILJS_TEMPLATE_ID,
        {
          from_name: values.name.trim(),
          reply_to: values.email.trim(),
          profile: values.profile,
          subject: values.subject.trim() || 'Novo contacto do site',
          message: values.message.trim(),
        },
        { publicKey: VITE_EMAILJS_PUBLIC_KEY },
      )
      setStatus('sent')
    } catch (error) {
      console.error('Falha ao enviar mensagem através do EmailJS:', error)
      setSubmitError('Não foi possível enviar a mensagem. Tente novamente mais tarde.')
      setStatus('error')
    }
  }

  function reset() {
    setValues(EMPTY)
    setErrors({})
    setSubmitError('')
    setStatus('idle')
  }

  return (
    <section className="section section--white contact" id="contactos">
      <div className="container contact__inner">
        <div className="contact__info">
          <SectionHeading
            as={headingAs}
            label="Contactos"
            title="Vamos conversar."
            text="Tem dúvidas sobre a plataforma ou quer acompanhar o lançamento? Envie-nos uma mensagem e respondemos com a maior brevidade possível."
          />

          <ul className="contact__details">
            <li>
              <Mail size={20} />
              <div>
                <p className="contact__detail-label">Email</p>
                <a href={`mailto:${COMPANY.email}`} className="contact__detail-value">
                  {COMPANY.email}
                </a>
              </div>
            </li>
            <li>
              <Phone size={20} />
              <div>
                <p className="contact__detail-label">Telefone</p>
                <a href={`tel:${COMPANY.phone.replace(/\s/g, '')}`} className="contact__detail-value">
                  {COMPANY.phone}
                </a>
              </div>
            </li>
            <li>
              <MapPin size={20} />
              <div>
                <p className="contact__detail-label">Morada</p>
                <p className="contact__detail-value">{COMPANY.address}</p>
              </div>
            </li>
            <li>
              <Clock size={20} />
              <div>
                <p className="contact__detail-label">Horário</p>
                <p className="contact__detail-value">{COMPANY.hours}</p>
              </div>
            </li>
          </ul>
        </div>

        <div className="contact__card">
          {status === 'sent' ? (
            <div className="contact__success" role="status">
              <CircleCheck size={40} strokeWidth={1.5} />
              <h3>Mensagem enviada</h3>
              <p>Obrigado pelo seu contacto. A nossa equipa irá responder para o email indicado.</p>
              <Button variant="secondary" onClick={reset}>
                Enviar outra mensagem
              </Button>
            </div>
          ) : (
            <form className="contact__form" onSubmit={handleSubmit} noValidate>
              {submitError && (
                <p className="contact__error" role="alert">
                  {submitError}
                </p>
              )}
              <div className="contact__row">
                <Field label="Nome" error={errors.name} htmlFor="c-name">
                  <input
                    id="c-name"
                    type="text"
                    autoComplete="name"
                    placeholder="O seu nome"
                    value={values.name}
                    onChange={(e) => update('name', e.target.value)}
                  />
                </Field>
                <Field label="Email" error={errors.email} htmlFor="c-email">
                  <input
                    id="c-email"
                    type="email"
                    autoComplete="email"
                    placeholder="nome@exemplo.pt"
                    value={values.email}
                    onChange={(e) => update('email', e.target.value)}
                  />
                </Field>
              </div>

              <div className="contact__row">
                <Field label="Perfil" error={errors.profile} htmlFor="c-profile">
                  <select id="c-profile" value={values.profile} onChange={(e) => update('profile', e.target.value)}>
                    <option value="">Selecione uma opção</option>
                    <option>Pessoa singular</option>
                    <option>Família</option>
                    <option>Pequena empresa</option>
                    <option>Outro</option>
                  </select>
                </Field>
                <Field label="Assunto" optional htmlFor="c-subject">
                  <input
                    id="c-subject"
                    type="text"
                    placeholder="Ex.: Pedido de informação"
                    value={values.subject}
                    onChange={(e) => update('subject', e.target.value)}
                  />
                </Field>
              </div>

              <Field label="Mensagem" error={errors.message} htmlFor="c-message">
                <textarea
                  id="c-message"
                  rows={5}
                  placeholder="Como podemos ajudar?"
                  value={values.message}
                  onChange={(e) => update('message', e.target.value)}
                />
              </Field>

              <label className={`contact__consent${errors.consent ? ' has-error' : ''}`}>
                <input type="checkbox" checked={values.consent} onChange={(e) => update('consent', e.target.checked)} />
                <span>
                  Li e aceito a <Link to="/privacidade">Política de Privacidade</Link> e autorizo o tratamento dos meus
                  dados para resposta a este pedido.
                </span>
              </label>
              {errors.consent && <p className="contact__error">{errors.consent}</p>}

              <Button type="submit" size="lg" className="contact__submit" disabled={status === 'sending'}>
                {status === 'sending' ? 'A enviar…' : 'Enviar mensagem'}
                {status !== 'sending' && <Send size={18} />}
              </Button>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}

function Field({ label, error, optional = false, htmlFor, children }) {
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label className="field__label" htmlFor={htmlFor}>
        {label}
        {optional && <span className="field__optional"> (opcional)</span>}
      </label>
      {children}
      {error && <p className="contact__error">{error}</p>}
    </div>
  )
}

function validate(v) {
  const e = {}
  if (!v.name.trim()) e.name = 'Indique o seu nome.'
  if (!v.email.trim()) e.email = 'Indique o seu email.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) e.email = 'Introduza um email válido.'
  if (!v.profile) e.profile = 'Selecione o seu perfil.'
  if (v.message.trim().length < 10) e.message = 'Escreva uma mensagem com pelo menos 10 caracteres.'
  if (!v.consent) e.consent = 'É necessário aceitar a Política de Privacidade.'
  return e
}

function demoErrors() {
  return validate(EMPTY)
}
