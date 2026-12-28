import { useState, type ChangeEvent, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Star, Trash2, Upload } from 'lucide-react';
import type { PropertyItem } from '../types';
import { uploadMediaFile } from '../lib/api';

interface AdminPropertyFormProps {
  initial?: PropertyItem | null;
  defaultOrder: number;
  token: string;
  onCancel: () => void;
  onSaved: (item: PropertyItem, isEdit: boolean) => void;
}

export function AdminPropertyForm({
  initial,
  defaultOrder,
  token,
  onCancel,
  onSaved,
}: AdminPropertyFormProps) {
  const isEdit = Boolean(initial?.id);
  const [titulo, setTitulo] = useState(initial?.titulo || '');
  const [descricao, setDescricao] = useState(initial?.descricao || '');
  const [sobConsulta, setSobConsulta] = useState(initial?.sobConsulta ?? false);
  const [preco, setPreco] = useState(initial?.preco ? String(initial.preco) : '');
  const [finalidade, setFinalidade] = useState<'venda' | 'aluguel'>(initial?.finalidade || 'venda');
  const [tipo, setTipo] = useState(initial?.tipo || 'Apartamento');
  const [bairro, setBairro] = useState(initial?.bairro || '');
  const [cidade, setCidade] = useState(initial?.cidade || 'Paraíba - PB');
  const [quartos, setQuartos] = useState(String(initial?.quartos ?? 0));
  const [suites, setSuites] = useState(String(initial?.suites ?? 0));
  const [banheiros, setBanheiros] = useState(String(initial?.banheiros ?? 0));
  const [vagas, setVagas] = useState(String(initial?.vagas ?? 0));
  const [areaM2, setAreaM2] = useState(String(initial?.areaM2 ?? 0));
  const [codigo, setCodigo] = useState(initial?.codigo || '');
  const [diferenciaisText, setDiferenciaisText] = useState((initial?.diferenciais || []).join('\n'));
  const [destaque, setDestaque] = useState(initial?.destaque ?? false);
  const [status, setStatus] = useState<'publicado' | 'oculto'>(initial?.status || 'publicado');
  const [ordem, setOrdem] = useState(String(initial?.ordem ?? defaultOrder));
  const [fotos, setFotos] = useState<string[]>(initial?.fotos || []);
  const [capaUrl, setCapaUrl] = useState(initial?.capaUrl || initial?.fotos?.[0] || '');
  const [videoUrl, setVideoUrl] = useState(initial?.videoUrl || '');
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handlePhotosUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setError('');
    setUploadingPhotos(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const url = await uploadMediaFile(file, token);
        uploadedUrls.push(url);
      }
      setFotos((prev) => {
        const next = [...prev, ...uploadedUrls];
        if (!capaUrl && next.length > 0) {
          setCapaUrl(next[0]);
        }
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
      const url = await uploadMediaFile(file, token);
      setVideoUrl(url);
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
      if (capaUrl === url) {
        setCapaUrl(next[0] || '');
      }
      return next;
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!titulo.trim()) {
      setError('Informe o título do imóvel.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      const payload = {
        id: initial?.id,
        titulo: titulo.trim(),
        descricao: descricao.trim(),
        sobConsulta,
        preco: sobConsulta ? null : Number(preco) || 0,
        finalidade,
        tipo: tipo.trim(),
        bairro: bairro.trim(),
        cidade: cidade.trim(),
        quartos: Number(quartos) || 0,
        suites: Number(suites) || 0,
        banheiros: Number(banheiros) || 0,
        vagas: Number(vagas) || 0,
        areaM2: Number(areaM2) || 0,
        codigo: codigo.trim(),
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
      };

      const res = await fetch('/api/imoveis', {
        method: isEdit ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Erro ao salvar imóvel');
      }
      onSaved(data as PropertyItem, isEdit);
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
          {isEdit ? 'Editar imóvel' : 'Novo imóvel'}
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
        <div className="md:col-span-8">
          <label className={labelClass}>Título do imóvel *</label>
          <input
            type="text"
            required
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Ex: Apartamento 3 Quartos com Suíte"
            className={inputClass}
          />
        </div>
        <div className="md:col-span-4">
          <label className={labelClass}>Código</label>
          <input
            type="text"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            placeholder="Ex: SM-001"
            className={inputClass}
          />
        </div>

        <div className="md:col-span-4">
          <label className={labelClass}>Finalidade</label>
          <select
            value={finalidade}
            onChange={(e) => setFinalidade(e.target.value as 'venda' | 'aluguel')}
            className={inputClass}
          >
            <option value="venda">Venda</option>
            <option value="aluguel">Aluguel</option>
          </select>
        </div>

        <div className="md:col-span-4">
          <label className={labelClass}>Tipo do imóvel</label>
          <input
            type="text"
            value={tipo}
            onChange={(e) => setTipo(e.target.value)}
            placeholder="Apartamento, Cobertura, Sobrado, Casa..."
            className={inputClass}
          />
        </div>

        <div className="md:col-span-4">
          <label className={labelClass}>Valor (R$)</label>
          <div className="space-y-2">
            <input
              type="number"
              min="0"
              disabled={sobConsulta}
              value={sobConsulta ? '' : preco}
              onChange={(e) => setPreco(e.target.value)}
              placeholder={sobConsulta ? 'Sob consulta' : '850000'}
              className={`${inputClass} disabled:opacity-50`}
            />
            <label className="inline-flex items-center gap-2 text-xs text-[#526075] cursor-pointer">
              <input
                type="checkbox"
                checked={sobConsulta}
                onChange={(e) => setSobConsulta(e.target.checked)}
                className="accent-[#1A3A6B]"
              />
              Exibir como &ldquo;Sob consulta&rdquo;
            </label>
          </div>
        </div>

        <div className="md:col-span-6">
          <label className={labelClass}>Bairro</label>
          <input
            type="text"
            value={bairro}
            onChange={(e) => setBairro(e.target.value)}
            placeholder="Ex: Bairro do imóvel"
            className={inputClass}
          />
        </div>

        <div className="md:col-span-6">
          <label className={labelClass}>Cidade</label>
          <input
            type="text"
            value={cidade}
            onChange={(e) => setCidade(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="md:col-span-2 col-span-6">
          <label className={labelClass}>Quartos</label>
          <input type="number" min="0" value={quartos} onChange={(e) => setQuartos(e.target.value)} className={inputClass} />
        </div>
        <div className="md:col-span-2 col-span-6">
          <label className={labelClass}>Suítes</label>
          <input type="number" min="0" value={suites} onChange={(e) => setSuites(e.target.value)} className={inputClass} />
        </div>
        <div className="md:col-span-2 col-span-6">
          <label className={labelClass}>Banheiros</label>
          <input type="number" min="0" value={banheiros} onChange={(e) => setBanheiros(e.target.value)} className={inputClass} />
        </div>
        <div className="md:col-span-2 col-span-6">
          <label className={labelClass}>Vagas</label>
          <input type="number" min="0" value={vagas} onChange={(e) => setVagas(e.target.value)} className={inputClass} />
        </div>
        <div className="md:col-span-2 col-span-6">
          <label className={labelClass}>Área (m²)</label>
          <input type="number" min="0" value={areaM2} onChange={(e) => setAreaM2(e.target.value)} className={inputClass} />
        </div>
        <div className="md:col-span-2 col-span-6">
          <label className={labelClass}>Ordem</label>
          <input type="number" min="0" value={ordem} onChange={(e) => setOrdem(e.target.value)} className={inputClass} />
        </div>

        <div className="md:col-span-12">
          <label className={labelClass}>Descrição completa (com parágrafos)</label>
          <textarea
            rows={5}
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder="Descreva os ambientes, vista, acabamentos e diferenciais do imóvel..."
            className={inputClass}
          />
        </div>

        <div className="md:col-span-12">
          <label className={labelClass}>Diferenciais (um por linha)</label>
          <textarea
            rows={3}
            value={diferenciaisText}
            onChange={(e) => setDiferenciaisText(e.target.value)}
            placeholder={'Varanda gourmet\nLazer completo no condomínio\nExcelente localização'}
            className={inputClass}
          />
        </div>

        <div className="md:col-span-6">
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

        <div className="md:col-span-6 flex items-end pb-2">
          <label className="inline-flex items-center gap-2.5 text-sm text-[#0F1F3A] cursor-pointer">
            <input
              type="checkbox"
              checked={destaque}
              onChange={(e) => setDestaque(e.target.checked)}
              className="w-4 h-4 accent-[#1A3A6B]"
            />
            Marcar como imóvel em destaque
          </label>
        </div>
      </div>

      <div className="pt-6 border-t border-[#E4EAF2] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className={labelClass}>Fotos do imóvel</p>
            <p className="text-xs text-[#526075]">
              Envie várias fotos de uma vez, reordene e escolha qual será a foto de capa.
            </p>
          </div>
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
                <div
                  key={`${url}-${idx}`}
                  className={`border rounded-xl p-2 bg-[#F6F8FB] space-y-2 ${
                    isCover ? 'border-[#1A3A6B]' : 'border-[#E4EAF2]'
                  }`}
                >
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#EEF2F7]">
                    <img src={url} alt={`Foto ${idx + 1}`} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    <button
                      type="button"
                      onClick={() => setCapaUrl(url)}
                      className={`inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.1em] ${
                        isCover ? 'text-[#1A3A6B] font-semibold' : 'text-[#526075] hover:text-[#0F1F3A]'
                      }`}
                    >
                      <Star className="w-3 h-3" />
                      {isCover ? 'Capa' : 'Usar capa'}
                    </button>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => movePhoto(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Mover para esquerda"
                        className="p-1 text-[#526075] hover:text-[#0F1F3A] disabled:opacity-30"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => movePhoto(idx, 1)}
                        disabled={idx === fotos.length - 1}
                        aria-label="Mover para direita"
                        className="p-1 text-[#526075] hover:text-[#0F1F3A] disabled:opacity-30"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removePhoto(url)}
                        aria-label="Remover foto"
                        className="p-1 text-[#526075] hover:text-[#0F1F3A]"
                      >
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
          <div>
            <p className={labelClass}>Vídeo do imóvel</p>
            <p className="text-xs text-[#526075]">
              Toca no hover do card no computador e em primeiro lugar na ficha com duração real.
            </p>
          </div>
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
                className="px-3.5 py-2.5 border border-[#E4EAF2] rounded-full text-xs uppercase tracking-[0.14em] text-[#526075] hover:text-[#0F1F3A]"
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

      <div className="pt-6 border-t border-[#E4EAF2] flex flex-wrap items-center justify-end gap-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-3 border border-[#E4EAF2] text-xs uppercase tracking-[0.18em] text-[#526075] hover:text-[#0F1F3A] rounded-full"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={saving || uploadingPhotos || uploadingVideo}
          className="px-8 py-3.5 bg-[#0F1F3A] text-[#FFFFFF] text-xs uppercase tracking-[0.18em] hover:bg-[#1A3A6B] transition-colors disabled:opacity-50 rounded-full"
        >
          {saving ? 'Salvando...' : isEdit ? 'Salvar alterações' : 'Publicar imóvel'}
        </button>
      </div>
    </form>
  );
}
