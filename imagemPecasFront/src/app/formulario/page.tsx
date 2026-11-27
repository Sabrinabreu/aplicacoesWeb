'use client'

import { Template } from '@/components'
import { useImageService } from '@/resources/image/image.service'
import { useState, useRef, DragEvent, ChangeEvent } from 'react'
import Link from 'next/link'

export default function FormularioPage() {
  const service = useImageService()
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
    if (!['image/png', 'image/jpeg', 'image/gif'].includes(f.type)) {
      setFeedback({ type: 'err', msg: 'Formato inválido. Use PNG, JPEG ou GIF.' })
      return
    }
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setFeedback(null)
    if (!name) setName(f.name.replace(/\.[^/.]+$/, ''))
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
    if (!file || !name) {
      setFeedback({ type: 'err', msg: 'Escolha uma imagem e defina um nome.' })
      return
    }
    setSaving(true)
    setFeedback(null)
    try {
      await service.salvar(file, name, tags)
      setFeedback({ type: 'ok', msg: 'Peça cadastrada com sucesso!' })
      setFile(null); setPreview(''); setName(''); setTagsInput('')
    } catch (e) {
      setFeedback({ type: 'err', msg: 'Falha ao cadastrar. Verifique o back.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Template>
      {/* Cabeçalho da página */}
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
        {/* Coluna esquerda — preview grande */}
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
                  {file?.name} • {file ? Math.round(file.size / 1024) : 0} KB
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
                <p className="text-sm text-foreground/50 mt-1">ou clique pra escolher do dispositivo</p>
                <p className="text-xs text-foreground/40 mt-3">PNG, JPEG ou GIF</p>
              </div>
            )}
          </div>
          <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/gif" className="hidden" onChange={onFileInput} />
        </div>

        {/* Coluna direita — form */}
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-surface border border-border rounded-3xl p-6 shadow-sm">
            <label className="block text-sm font-semibold text-foreground mb-2">
              Nome da imagem
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Vaso de cerâmica azul"
              className="w-full border border-border bg-background text-foreground px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 placeholder:text-foreground/40"
            />

            <label className="block text-sm font-semibold text-foreground mt-5 mb-2">
              Tags <span className="text-foreground/40 font-normal">(separe por vírgula)</span>
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="cerâmica, azul, artesanal"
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
            disabled={saving || !file || !name}
            className="w-full bg-primary hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed text-secondary font-semibold px-6 py-3.5 rounded-2xl transition-colors shadow-sm"
          >
            {saving ? 'Salvando…' : 'Cadastrar peça'}
          </button>

          <p className="text-xs text-center text-foreground/40">
            A imagem será enviada para o acervo e ficará disponível na galeria.
          </p>
        </div>
      </div>
    </Template>
  )
}