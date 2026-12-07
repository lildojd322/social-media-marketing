'use client'
import { bidSchema } from '../../../lib/zod'
import { useState } from 'react'
import styles from './ContactForm.module.scss'
import Toast from '../Toast/Toast'
import SubmitButton from '../SubmitButton/SubmitButton'


const ContactForm = () => {

    const [message, setMessage] = useState('')
    const [showToast, setShowToast] = useState(false)
    const [isError, setIsError] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)




    const handleSubmit = async (event) => {
        event.preventDefault()
        setShowToast(false)


        const formElement = event.currentTarget
        const formData = new FormData(formElement)
        const data = Object.fromEntries(formData.entries())
        const validation = bidSchema.safeParse(data)


        if (!validation.success) {
            setMessage(validation.error.issues[0].message)
            setIsError(true)
            setShowToast(true)
            return
        }

        const { email, name, message: userMessage, honey_pot_field } = validation.data

        try {
            setIsSubmitting(true)
            const response = await fetch('/api/send-lead/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email, name: name, message: userMessage, honey_pot_field: honey_pot_field })
            })

            const resData = await response.json()

            if (!response.ok || !resData.success) {
                setMessage(resData.error || "Si è verificato un errore. Riprova più tardi.")
                setIsError(true)
                setShowToast(true)
                setIsSubmitting(false)
                return
            }

            setMessage('La tua richiesta è stata inviata!')
            setIsError(false)
            setShowToast(true)
            setIsSubmitting(false)
            formElement.reset()

        } catch (err) {
            setMessage("Errore di connessione. Controlla la tua rete.")
            setIsError(true)
            setIsSubmitting(false)
            setShowToast(true)
        }
    }

    return (
        <div className={styles.main}>
            <form onSubmit={handleSubmit} className={styles.form} action="">
                <div style={{ display: 'none' }} aria-hidden="true">
                    <input type="text" name="honey_pot_field" tabIndex="-1" autoComplete="off" />
                </div>
                <input className={styles.nameInput} id="name" name="name" type="text" placeholder="Nome" />
                <input className={styles.emailInput} id="email" name="email" type="email" placeholder="Email" />
                <input className={styles.messageInput} id="message" name="message" type="text" placeholder="Messaggio" />

                <label className={styles.privacyLabel}>
                    <input
                        type="checkbox"
                        name="privacyConsent"
                    />
                    <span>
                        Ho letto e accetto la{' '}
                        <a href="https://www.iubenda.com/privacy-policy/41209327" target="_blank" rel="noopener noreferrer">
                            Privacy Policy
                        </a>{' '}
                        e acconsento al trattamento dei miei dati personali per essere ricontattato.
                    </span>
                </label>

                <SubmitButton style={{ width: 'clamp(280px, 49.63vw, 953px)' }} isSubmitting={isSubmitting}>
                    Invia
                </SubmitButton>

                <p className={`${styles.error} ${isError && showToast ? styles.visible : ''}`}>
                    {message}
                </p>
            </form>

            <Toast
                isOpen={showToast && !isError}
                isError={false}
                message={message}
                onClose={() => setShowToast(false)}
            />
        </div>
    )

}

export default ContactForm
