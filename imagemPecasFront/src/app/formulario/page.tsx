'use client'

import { Template } from '@/components'
import { useState, useRef, DragEvent, ChangeEvent } from 'react'
import Link from 'next/link'

const MAX_SIZE_MB = 4
const MAX_LEN = 50
const ACCEPTED = ['image/png', 'image/jpeg', 'image/gif']

export default function FormularioPage() {
  const inputRef = useRef<HTMLInputElement>(null)

  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string>('')
  const [name, setName] = useState('')
  const [tagsInput, setTagsInput] = useState('')
  const [dragging, setDragging] = useState(false)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null)

  const tags = tagsInput
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)

  function pickFile(f: File | null) {
    if (!f) return

    if (!ACCEPTED.includes(f.type)) {
      setFeedback({ type: 'err', msg: 'Formato inválido. Use PNG, JPEG ou GIF.' })
      return
    }
    if (f.size > MAX_SIZE_MB * 1024 * 1024) {
      setFeedback({ type: 'err', msg: `Arquivo maior que ${MAX_SIZE_MB} MB.` })
      return
    }

    setFile(f)
    setPreview(URL.createObjectURL(f))
    setFeedback(null)
    if (!name) setName(f.name.replace(/\.[^/.]+$/, '').slice(0, MAX_LEN))
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setDragging(false)
    pickFile(e.dataTransfer.files?.[0] ?? null)
  }

  function onFileInput(e: ChangeEvent<HTMLInputElement>) {
    pickFile(e.target.files?.[0] ?? null)
  }

  function removeTag(tag: string) {
    setTagsInput(tags.filter((t) => t !== tag).join(', '))
  }

  async function submit() {
    setFeedback(null)

    if (!file) {
      setFeedback({ type: 'err', msg: 'Selecione uma imagem.' }); return
    }
    if (!name.trim()) {
      setFeedback({ type: 'err', msg: 'Informe um nome.' }); return
    }
    if (name.length > MAX_LEN) {
      setFeedback({ type: 'err', msg: `Nome deve ter no máximo ${MAX_LEN} caracteres.` }); return
    }
    if (tags.length === 0) {
      setFeedback({ type: 'err', msg: 'Informe ao menos uma tag.' }); return
    }
    if (tags.some((t) => t.length > MAX_LEN)) {
      setFeedback({ type: 'err', msg: `Cada tag deve ter no máximo ${MAX_LEN} caracteres.` }); return
    }

    setSaving(true)
    try {
      // SIMULAÇÃO LOCAL 
      await new Promise((r) => setTimeout(r, 600))

      const stored = JSON.parse(localStorage.getItem('_mock_images') ?? '[]')
      stored.push({
        name: name.trim(),
        tags,
        size: file.size,
        type: file.type,
        createdAt: new Date().toISOString(),
      })
      localStorage.setItem('_mock_images', JSON.stringify(stored))

      setFeedback({ type: 'ok', msg: 'Peça cadastrada com sucesso!' })
      setFile(null); setPreview(''); setName(''); setTagsInput('')
    } catch (e: any) {
      setFeedback({ type: 'err', msg: e.message ?? 'Falha ao cadastrar.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Template>
      <section className="mb-10">
        <div className="flex items-center gap-3 text-sm text-foreground/50 mb-2">
          <Link href="/galeria" className="hover:text-accent transition-colors">← Voltar pra galeria</Link>
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-primary dark:text-secondary">
          Cadastro de Nova Imagem
        </h1>
        <p className="mt-2 text-foreground/60 max-w-xl">
          Adicione uma imagem ao acervo. Dê um nome e escolha tags que ajudem outros usuários a encontrá-la!
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Preview */}
        <div className="lg:col-span-3 space-y-4">
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
            className={`relative rounded-3xl border-2 border-dashed transition-all cursor-pointer
              ${dragging
                ? 'border-accent bg-accent/10 scale-[1.01]'
                : preview
                  ? 'border-transparent bg-surface shadow-lg'
                  : 'border-border bg-surface-muted hover:border-accent/60 hover:bg-accent/5'}
            `}
            style={{ aspectRatio: '16 / 10' }}
          >
            {preview ? (
              <>
                <img src={preview} alt="preview" className="w-full h-full object-cover rounded-3xl" />
                <button
                  onClick={(e) => { e.stopPropagation(); setFile(null); setPreview('') }}
                  className="absolute top-3 right-3 bg-black/60 hover:bg-red-600 text-white rounded-full w-9 h-9 flex items-center justify-center transition-colors"
                  aria-label="Remover imagem"
                >
                  ✕
                </button>
                <div className="absolute bottom-3 left-3 bg-black/60 text-white text-xs px-3 py-1.5 rounded-full backdrop-blur-sm">
                  {file?.name} • {file ? (file.size / 1024 / 1024).toFixed(2) : 0} MB
                </div>
              </>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-8">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                  <svg className="w-8 h-8 text-primary dark:text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <p className="font-semibold text-foreground">Arraste uma imagem aqui</p>
                <p className="text-sm text-foreground/50 mt-1">ou clique pra escolher</p>
                <p className="text-xs text-foreground/40 mt-3">PNG, JPEG ou GIF · máx. {MAX_SIZE_MB} MB</p>
              </div>
            )}
          </div>
          <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/gif" className="hidden" onChange={onFileInput} />
        </div>

        {/* Form */}
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-surface border border-border rounded-3xl p-6 shadow-sm">
            <label className="block text-sm font-semibold text-foreground mb-2">
              Nome da Imagem <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={MAX_LEN}
              placeholder="Ex: Processador Intel"
              className="w-full border border-border bg-background text-foreground px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 placeholder:text-foreground/40"
            />
            <p className="text-xs text-foreground/40 mt-1">{name.length}/{MAX_LEN}</p>

            <label className="block text-sm font-semibold text-foreground mt-5 mb-2">
              Tags <span className="text-red-500">*</span>{' '}
              <span className="text-foreground/40 font-normal">(separe por vírgula)</span>
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="processador, geração 12"
              className="w-full border border-border bg-background text-foreground px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 placeholder:text-foreground/40"
            />

            {tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => removeTag(tag)}
                    className="group text-[11px] font-medium bg-accent/15 text-accent px-2.5 py-1 rounded-full border border-accent/30 hover:bg-red-500/15 hover:text-red-500 hover:border-red-500/40 transition-colors"
                    title="Remover tag"
                  >
                    #{tag} <span className="opacity-60 group-hover:opacity-100">×</span>
                  </button>
                ))}
              </div>
            )}
            <p className="text-xs text-foreground/40 mt-2">
              As 3 primeiras tags aparecem sobre o card na galeria para todos os usuários.
            </p>
          </div>

          {feedback && (
            <div className={`rounded-xl px-4 py-3 text-sm border ${
              feedback.type === 'ok'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                : 'bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400'
            }`}>
              {feedback.msg}
            </div>
          )}

          <button
            onClick={submit}
            disabled={saving || !file || !name.trim() || tags.length === 0}
            className="w-full bg-primary hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed text-secondary font-semibold px-6 py-3.5 rounded-2xl transition-colors shadow-sm"
          >
            {saving ? 'Salvando…' : 'Cadastrar peça'}
          </button>
        </div>
      </div>
    </Template>
  )
}