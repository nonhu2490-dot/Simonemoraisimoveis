import { useState, type ChangeEvent, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Plus, Star, Trash2, Upload } from 'lucide-react';
import type { DevelopmentItem, TypologyItem } from '../types';
import { uploadMediaFile } from '../lib/api';

interface AdminDevelopmentFormProps {
  initial?: DevelopmentItem | null;
  defaultOrder: number;
  token: string;
  onCancel: () => void;
  onSaved: (item: DevelopmentItem, isEdit: boolean) => void;
}

export function AdminDevelopmentForm({
  initial,
  defaultOrder,
  token,
  onCancel,
  onSaved,
}: AdminDevelopmentFormProps) {
  const isEdit = Boolean(initial?.id);
  const [nome, setNome] = useState(initial?.nome || '');
  const [construtora, setConstrutora] = useState(initial?.construtora || '');
  const [bairro, setBairro] = useState(initial?.bairro || '');
  const [cidade, setCidade] = useState(initial?.cidade || 'Paraíba - PB');
  const [statusObra, setStatusObra] = useState<'lançamento' | 'em obras' | 'pronto'>(
    initial?.statusObra || 'lançamento'
  );
  const [entregaPrevista, setEntregaPrevista] = useState(initial?.entregaPrevista || '');
  const [descricao, setDescricao] = useState(initial?.descricao || '');
  const [diferenciaisText, setDiferenciaisText] = useState((initial?.diferenciais || []).join('\n'));
  const [destaque, setDestaque] = useState(initial?.destaque ?? false);
  const [status, setStatus] = useState<'publicado' | 'oculto'>(initial?.status || 'publicado');
  const [ordem, setOrdem] = useState(String(initial?.ordem ?? defaultOrder));
  const [fotos, setFotos] = useState<string[]>(initial?.fotos || []);
  const [capaUrl, setCapaUrl] = useState(initial?.capaUrl || initial?.fotos?.[0] || '');
  const [videoUrl, setVideoUrl] = useState(initial?.videoUrl || '');
  const [tipologias, setTipologias] = useState<TypologyItem[]>(initial?.tipologias || []);

  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const addTipologia = () => {
    setTipologias((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        nome: '',
        quartos: 3,
        suites: 1,
        areaM2: 0,
        precoAPartir: null,
        sobConsulta: false,
      },
    ]);
  };

  const updateTipologia = (id: string, patch: Partial<TypologyItem>) => {
    setTipologias((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  };

  const removeTipologia = (id: string) => {
    setTipologias((prev) => prev.filter((t) => t.id !== id));
  };

  const handlePhotosUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setError('');
    setUploadingPhotos(true);
    try {
      const urls: string[] = [];
      for (const f of files) {
        urls.push(await uploadMediaFile(f, token));
      }
      setFotos((prev) => {
        const next = [...prev, ...urls];
        if (!capaUrl && next.length > 0) setCapaUrl(next[0]);
        return next;
      });
    } catch (err: any) {
      setError(err?.message || 'Erro ao enviar fotos');
    } finally {
      setUploadingPhotos(false);
      e.target.value = '';
    }
  };

  const handleVideoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploadingVideo(true);
    try {
      setVideoUrl(await uploadMediaFile(file, token));
    } catch (err: any) {
      setError(err?.message || 'Erro ao enviar vídeo');
    } finally {
      setUploadingVideo(false);
      e.target.value = '';
    }
  };

  const movePhoto = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= fotos.length) return;
    const next = [...fotos];
    [next[idx], next[target]] = [next[target], next[idx]];
    setFotos(next);
  };

  const removePhoto = (url: string) => {
    setFotos((prev) => {
      const next = prev.filter((u) => u !== url);
      if (capaUrl === url) setCapaUrl(next[0] || '');
      return next;
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) {
      setError('Informe o nome do empreendimento.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      const payload = {
        id: initial?.id,
        nome: nome.trim(),
        construtora: construtora.trim(),
        bairro: bairro.trim(),
        cidade: cidade.trim(),
        statusObra,
        entregaPrevista: entregaPrevista.trim(),
        descricao: descricao.trim(),
        diferenciais: diferenciaisText
          .split('\n')
          .map((d) => d.trim())
          .filter(Boolean),
        destaque,
        status,
        ordem: Number(ordem) || 0,
        fotos,
        capaUrl: capaUrl && fotos.includes(capaUrl) ? capaUrl : fotos[0] || '',
        videoUrl,
        tipologias,
      };

      const res = await fetch('/api/empreendimentos', {
        method: isEdit ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Erro ao salvar empreendimento');
      }
      onSaved(data as DevelopmentItem, isEdit);
    } catch (err: any) {
      setError(err?.message || 'Erro ao salvar');
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#E4EAF2] focus:border-[#1A3A6B] outline-none text-sm text-[#0F1F3A] rounded-xl';
  const labelClass = 'block text-xs uppercase tracking-[0.14em] text-[#526075] mb-1.5';

  return (
    <form onSubmit={handleSubmit} className="bg-[#FFFFFF] border border-[#E4EAF2] rounded-2xl p-5 sm:p-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E4EAF2]">
        <h3 className="font-serif-editorial text-3xl text-[#0F1F3A]">
          {isEdit ? 'Editar empreendimento' : 'Novo empreendimento'}
        </h3>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border border-[#E4EAF2] text-xs uppercase tracking-[0.16em] text-[#526075] hover:text-[#0F1F3A] rounded-full"
        >
          Voltar à lista
        </button>
      </div>

      {error && (
        <div className="p-4 border border-[#B8934A] bg-[#F6F8FB] rounded-xl text-sm text-[#0F1F3A]">{error}</div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        <div className="md:col-span-6">
          <label className={labelClass}>Nome do empreendimento *</label>
          <input type="text" required value={nome} onChange={(e) => setNome(e.target.value)} className={inputClass} />
        </div>
        <div className="md:col-span-6">
          <label className={labelClass}>Construtora ou Incorporadora</label>
          <input type="text" value={construtora} onChange={(e) => setConstrutora(e.target.value)} className={inputClass} />
        </div>

        <div className="md:col-span-4">
          <label className={labelClass}>Bairro</label>
          <input type="text" value={bairro} onChange={(e) => setBairro(e.target.value)} placeholder="Ex: Bairro do empreendimento" className={inputClass} />
        </div>
        <div className="md:col-span-4">
          <label className={labelClass}>Cidade</label>
          <input type="text" value={cidade} onChange={(e) => setCidade(e.target.value)} className={inputClass} />
        </div>
        <div className="md:col-span-4">
          <label className={labelClass}>Status da obra</label>
          <select
            value={statusObra}
            onChange={(e) => setStatusObra(e.target.value as 'lançamento' | 'em obras' | 'pronto')}
            className={inputClass}
          >
            <option value="lançamento">Lançamento</option>
            <option value="em obras">Em obras</option>
            <option value="pronto">Pronto</option>
          </select>
        </div>

        <div className="md:col-span-4">
          <label className={labelClass}>Entrega prevista</label>
          <input
            type="text"
            value={entregaPrevista}
            onChange={(e) => setEntregaPrevista(e.target.value)}
            placeholder="Ex: Dezembro de 2027"
            className={inputClass}
          />
        </div>
        <div className="md:col-span-4">
          <label className={labelClass}>Status no site</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as 'publicado' | 'oculto')}
            className={inputClass}
          >
            <option value="publicado">Publicado</option>
            <option value="oculto">Oculto</option>
          </select>
        </div>
        <div className="md:col-span-4">
          <label className={labelClass}>Ordem de exibição</label>
          <input type="number" min="0" value={ordem} onChange={(e) => setOrdem(e.target.value)} className={inputClass} />
        </div>

        <div className="md:col-span-12">
          <label className="inline-flex items-center gap-2.5 text-sm text-[#0F1F3A] cursor-pointer">
            <input
              type="checkbox"
              checked={destaque}
              onChange={(e) => setDestaque(e.target.checked)}
              className="w-4 h-4 accent-[#1A3A6B]"
            />
            Exibir na coleção em destaque
          </label>
        </div>

        <div className="md:col-span-12">
          <label className={labelClass}>Descrição completa</label>
          <textarea rows={4} value={descricao} onChange={(e) => setDescricao(e.target.value)} className={inputClass} />
        </div>

        <div className="md:col-span-12">
          <label className={labelClass}>Diferenciais (um por linha)</label>
          <textarea rows={3} value={diferenciaisText} onChange={(e) => setDiferenciaisText(e.target.value)} className={inputClass} />
        </div>
      </div>

      <div className="pt-6 border-t border-[#E4EAF2] space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className={labelClass}>Tipologias e plantas</p>
            <p className="text-xs text-[#526075]">Adicione cada variação de planta do empreendimento.</p>
          </div>
          <button
            type="button"
            onClick={addTipologia}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#0F1F3A] text-xs uppercase tracking-[0.16em] text-[#0F1F3A] hover:bg-[#0F1F3A] hover:text-[#FFFFFF] transition-colors rounded-full"
          >
            <Plus className="w-3.5 h-3.5" />
            Adicionar tipologia
          </button>
        </div>

        {tipologias.map((t, index) => (
          <div key={t.id} className="p-4 bg-[#F6F8FB] border border-[#E4EAF2] rounded-xl grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-4">
              <label className={labelClass}>Nome da planta #{index + 1}</label>
              <input
                type="text"
                value={t.nome}
                onChange={(e) => updateTipologia(t.id, { nome: e.target.value })}
                placeholder="Ex: Tipo A — 3 Suítes"
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-1 col-span-4">
              <label className={labelClass}>Quartos</label>
              <input
                type="number"
                min="0"
                value={t.quartos}
                onChange={(e) => updateTipologia(t.id, { quartos: Number(e.target.value) || 0 })}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-1 col-span-4">
              <label className={labelClass}>Suítes</label>
              <input
                type="number"
                min="0"
                value={t.suites}
                onChange={(e) => updateTipologia(t.id, { suites: Number(e.target.value) || 0 })}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2 col-span-4">
              <label className={labelClass}>Área (m²)</label>
              <input
                type="number"
                min="0"
                value={t.areaM2}
                onChange={(e) => updateTipologia(t.id, { areaM2: Number(e.target.value) || 0 })}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-3">
              <label className={labelClass}>Preço a partir de (R$)</label>
              <input
                type="number"
                min="0"
                disabled={t.sobConsulta}
                value={t.sobConsulta ? '' : t.precoAPartir ?? ''}
                onChange={(e) =>
                  updateTipologia(t.id, {
                    precoAPartir: e.target.value ? Number(e.target.value) : null,
                  })
                }
                placeholder={t.sobConsulta ? 'Sob consulta' : '690000'}
                className={`${inputClass} disabled:opacity-50`}
              />
              <label className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-[#526075]">
                <input
                  type="checkbox"
                  checked={t.sobConsulta}
                  onChange={(e) => updateTipologia(t.id, { sobConsulta: e.target.checked })}
                  className="accent-[#1A3A6B]"
                />
                Sob consulta
              </label>
            </div>
            <div className="sm:col-span-1 flex justify-end">
              <button
                type="button"
                onClick={() => removeTipologia(t.id)}
                aria-label="Remover tipologia"
                className="p-2.5 text-[#526075] hover:text-[#0F1F3A]"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="pt-6 border-t border-[#E4EAF2] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className={labelClass}>Fotos do empreendimento</p>
          <label className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#F6F8FB] border border-[#0F1F3A] text-xs uppercase tracking-[0.16em] text-[#0F1F3A] hover:bg-[#0F1F3A] hover:text-[#FFFFFF] transition-colors cursor-pointer rounded-full">
            <Upload className="w-3.5 h-3.5" />
            {uploadingPhotos ? 'Enviando fotos...' : 'Enviar fotos'}
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handlePhotosUpload}
              disabled={uploadingPhotos}
              className="sr-only"
            />
          </label>
        </div>

        {fotos.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {fotos.map((url, idx) => {
              const isCover = capaUrl === url || (!capaUrl && idx === 0);
              return (
                <div key={`${url}-${idx}`} className={`border rounded-xl p-2 bg-[#F6F8FB] space-y-2 ${isCover ? 'border-[#1A3A6B]' : 'border-[#E4EAF2]'}`}>
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#EEF2F7]">
                    <img src={url} alt={`Foto ${idx + 1}`} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setCapaUrl(url)}
                      className={`inline-flex items-center gap-1 text-[11px] uppercase ${isCover ? 'text-[#1A3A6B] font-semibold' : 'text-[#526075]'}`}
                    >
                      <Star className="w-3 h-3" />
                      {isCover ? 'Capa' : 'Usar capa'}
                    </button>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => movePhoto(idx, -1)} disabled={idx === 0} className="p-1 text-[#526075] disabled:opacity-30">
                        <ArrowLeft className="w-3.5 h-3.5" />
                      </button>
                      <button type="button" onClick={() => movePhoto(idx, 1)} disabled={idx === fotos.length - 1} className="p-1 text-[#526075] disabled:opacity-30">
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button type="button" onClick={() => removePhoto(url)} className="p-1 text-[#526075] hover:text-[#0F1F3A]">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="pt-6 border-t border-[#E4EAF2] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className={labelClass}>Vídeo do empreendimento</p>
          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#F6F8FB] border border-[#0F1F3A] text-xs uppercase tracking-[0.16em] text-[#0F1F3A] hover:bg-[#0F1F3A] hover:text-[#FFFFFF] transition-colors cursor-pointer rounded-full">
              <Upload className="w-3.5 h-3.5" />
              {uploadingVideo ? 'Enviando vídeo...' : 'Enviar vídeo'}
              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                onChange={handleVideoUpload}
                disabled={uploadingVideo}
                className="sr-only"
              />
            </label>
            {videoUrl && (
              <button
                type="button"
                onClick={() => setVideoUrl('')}
                className="px-3.5 py-2.5 border border-[#E4EAF2] rounded-full text-xs uppercase tracking-[0.14em] text-[#526075]"
              >
                Remover vídeo
              </button>
            )}
          </div>
        </div>
        {videoUrl && (
          <div className="max-w-xl border border-[#E4EAF2] rounded-xl bg-[#F6F8FB] p-2">
            <video src={videoUrl} controls preload="metadata" className="w-full aspect-video object-contain rounded-lg" />
          </div>
        )}
      </div>

      <div className="pt-6 border-t border-[#E4EAF2] flex justify-end gap-4">
        <button type="button" onClick={onCancel} className="px-6 py-3 border border-[#E4EAF2] text-xs uppercase tracking-[0.18em] text-[#526075] rounded-full">
          Cancelar
        </button>
        <button
          type="submit"
          disabled={saving || uploadingPhotos || uploadingVideo}
          className="px-8 py-3.5 bg-[#0F1F3A] text-[#FFFFFF] text-xs uppercase tracking-[0.18em] hover:bg-[#1A3A6B] transition-colors disabled:opacity-50 rounded-full"
        >
          {saving ? 'Salvando...' : isEdit ? 'Salvar alterações' : 'Publicar empreendimento'}
        </button>
      </div>
    </form>
  );
}
