interface ImageCardProps {
  nome?: string;
  tamanho?: number;
  dataUpload?: string;
  src?: string;
  extension?: string;
  tags?: string;
}

export const ImageCard: React.FC<ImageCardProps> = ({
  nome,
  dataUpload,
  src,
  tamanho,
  extension,
  tags,
}: ImageCardProps) => {
  const tagList = (tags ?? '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 3);

  function openFull() {
    if (src) window.open(src, '_blank')
  }


  return (
    <div className="group relative bg-surface rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-border">
      {/* Imagem */}
      <div className="relative overflow-hidden h-52" onClick={openFull}>
        <img
          src={src}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          alt={nome}
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0" />

        {/* Badge de extensão */}
        <span className="absolute top-3 right-3 bg-primary/90 text-secondary text-xs font-bold px-2.5 py-1 rounded-full backdrop-blur-sm">
          {extension}
        </span>

        {/* Tags */}
        {tagList.length > 0 && (
          <div className="absolute bottom-2.5 right-2.5 flex flex-wrap gap-1.5">
            {tagList.map((tag) => (
              <span
                key={tag}
                className="text-[10px] font-semibold bg-black/55 text-white px-2 py-0.5 rounded-full border border-white/25 backdrop-blur-sm"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Corpo */}
      <div className="p-4">
        <h5 className="text-base font-semibold text-foreground truncate" title={nome}>
          {nome}
        </h5>
        <div className="mt-1 flex items-center justify-between text-xs text-foreground/60">
          <span>{formatBytes(tamanho, 2)}</span>
          <span>{dataUpload}</span>
        </div>
      </div>
    </div>
  );
};

function formatBytes(bytes: number = 0, decimals = 2) {
  if (!+bytes) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}