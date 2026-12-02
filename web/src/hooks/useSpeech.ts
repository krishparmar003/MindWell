import { useState, useRef, useCallback, useEffect } from 'react'

export type VoiceState = 'idle' | 'listening' | 'processing' | 'speaking'

interface UseSpeechReturn {
  voiceState: VoiceState
  transcript: string
  isSupported: boolean
  startListening: () => void
  stopListening: () => void
  speak: (text: string) => void
  cancelSpeaking: () => void
}

export function useSpeech(onTranscript?: (text: string) => void): UseSpeechReturn {
  const [voiceState, setVoiceState] = useState<VoiceState>('idle')
  const [transcript, setTranscript] = useState('')
  const recognitionRef = useRef<any>(null)
  const transcriptRef = useRef('')
  const voiceStateRef = useRef<VoiceState>('idle')

  const SpeechRecognitionClass =
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition

  const isSupported = !!SpeechRecognitionClass && !!window.speechSynthesis

  const updateVoiceState = (s: VoiceState) => {
    voiceStateRef.current = s
    setVoiceState(s)
  }

  const clearTranscript = () => {
    transcriptRef.current = ''
    setTranscript('')
  }

  const startListening = useCallback(() => {
    if (!SpeechRecognitionClass) return

    recognitionRef.current?.abort()

    const recognition = new SpeechRecognitionClass()
    recognitionRef.current = recognition

    // en-IN handles Indian-accented English and Hinglish naturally
    recognition.lang = 'en-IN'
    recognition.interimResults = true
    recognition.continuous = false
    recognition.maxAlternatives = 1

    recognition.onstart = () => updateVoiceState('listening')

    recognition.onresult = (event: any) => {
      let interim = ''
      let final = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript
        if (event.results[i].isFinal) final += t
        else interim += t
      }
      const current = final || interim
      setTranscript(current)
      transcriptRef.current = current
    }

    recognition.onend = () => {
      const finalText = transcriptRef.current.trim()
      clearTranscript()

      if (finalText && onTranscript) {
        updateVoiceState('processing')
        onTranscript(finalText)
        // Reset to idle after brief delay — speak() will override with 'speaking' if voice mode is on
        setTimeout(() => {
          if (voiceStateRef.current === 'processing') {
            updateVoiceState('idle')
          }
        }, 300)
      } else {
        // Nothing captured — return to idle immediately
        updateVoiceState('idle')
      }
    }

    recognition.onerror = (e: any) => {
      if (e.error === 'aborted') return  // intentional abort, not an error
      clearTranscript()
      updateVoiceState('idle')
    }

    try {
      recognition.start()
    } catch {
      updateVoiceState('idle')
    }
  }, [SpeechRecognitionClass, onTranscript])

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop()
  }, [])

  const speak = useCallback((text: string) => {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 0.92
    utterance.pitch = 1.0

    const pickVoice = () => {
      const voices = window.speechSynthesis.getVoices()
      const voice =
        voices.find((v) => v.lang === 'en-IN') ||
        voices.find((v) => v.lang.startsWith('en')) ||
        voices[0]
      if (voice) {
        utterance.voice = voice
        utterance.lang = voice.lang
      }
    }

    if (window.speechSynthesis.getVoices().length > 0) {
      pickVoice()
    } else {
      window.speechSynthesis.addEventListener('voiceschanged', pickVoice, { once: true })
    }

    utterance.onstart = () => updateVoiceState('speaking')
    utterance.onend = () => updateVoiceState('idle')
    utterance.onerror = () => updateVoiceState('idle')

    window.speechSynthesis.speak(utterance)
  }, [])

  const cancelSpeaking = useCallback(() => {
    window.speechSynthesis?.cancel()
    updateVoiceState('idle')
  }, [])

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort()
      window.speechSynthesis?.cancel()
    }
  }, [])

  return { voiceState, transcript, isSupported, startListening, stopListening, speak, cancelSpeaking }
}
