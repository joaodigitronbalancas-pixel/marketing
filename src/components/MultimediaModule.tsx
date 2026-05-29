import { useState } from "react";
import { 
  Video, 
  Image as ImageIcon, 
  Music, 
  Play, 
  Pause, 
  Scissors, 
  Sparkles, 
  RotateCcw, 
  Download, 
  Layers, 
  Trash2, 
  Upload, 
  VolumeX, 
  Tv, 
  Volume2, 
  Wand2 
} from "lucide-react";

export default function MultimediaModule() {
  const [activeSubTab, setActiveSubTab] = useState<"video" | "imagem" | "audio">("video");

  // Video Editor States
  const [videoTimeline, setVideoTimeline] = useState(32); // current seconds
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [cuts, setCuts] = useState<number[]>([15, 45]);
  const [autoSubtitles, setAutoSubtitles] = useState(false);
  const [aiEditingStarted, setAiEditingStarted] = useState(false);

  // Image Editor States
  const [selectedLayer, setSelectedLayer] = useState(1);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [backgroundRemoved, setBackgroundRemoved] = useState(false);
  const [socialTemplate, setSocialTemplate] = useState("Instagram Reels - 1080x1920");

  // Audio Editor States
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [reducedNoise, setReducedNoise] = useState(false);
  const [volume, setVolume] = useState(80);
  const [vocalBoost, setVocalBoost] = useState(false);

  const simulateAICuts = () => {
    setAiEditingStarted(true);
    setTimeout(() => {
      setCuts([10, 22, 35, 52]);
      setAiEditingStarted(false);
      alert("Automação IA: Seu vídeo foi analisado! Fizemos 4 cortes automáticos inteligentes removendo silêncios e introduzimos transições dinâmicas!");
    }, 1500);
  };

  const simulateBackdropRemoval = () => {
    setBackgroundRemoved(true);
    alert("Generative AI: Processamos a imagem de primeiro plano e removemos o fundo com precisão de máscara de canal alpha!");
  };

  return (
    <div className="space-y-6" id="multimedia-module">
      {/* Tab Selectors for Editors */}
      <div className="flex bg-slate-100 dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-purple-500/10">
        <button
          onClick={() => setActiveSubTab("video")}
          className={`flex-1 py-3 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
            activeSubTab === "video" 
              ? "bg-purple-600 text-white shadow-xs" 
              : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
          id="editor-video-tab"
        >
          <Video className="h-4.5 w-4.5" /> Editor Multimídia de Vídeo
        </button>
        <button
          onClick={() => setActiveSubTab("imagem")}
          className={`flex-1 py-3 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
            activeSubTab === "imagem" 
              ? "bg-purple-600 text-white shadow-xs" 
              : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
          id="editor-imagem-tab"
        >
          <ImageIcon className="h-4.5 w-4.5" /> Estúdio de Imagens & Camadas
        </button>
        <button
          onClick={() => setActiveSubTab("audio")}
          className={`flex-1 py-3 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
            activeSubTab === "audio" 
              ? "bg-purple-600 text-white shadow-xs" 
              : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
          id="editor-audio-tab"
        >
          <Music className="h-4.5 w-4.5" /> Estúdio de Áudio & Podcast
        </button>
      </div>

      {/* Editor 1: Video Module */}
      {activeSubTab === "video" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Monitor Display */}
          <div className="lg:col-span-2 bg-slate-950 rounded-2xl border border-slate-850 p-5 flex flex-col justify-between h-[480px]">
            <div className="flex justify-between items-center bg-slate-900/60 p-3 rounded-lg border border-slate-800">
              <span className="text-[10px] text-purple-400 font-bold flex items-center gap-1">
                <Tv className="h-3.5 w-3.5" /> Monitor Principal - TecnoCorp_teaser_v3.mp4
              </span>
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 font-mono px-2 py-0.5 rounded">
                1080p, 60 FPS
              </span>
            </div>

            {/* Video Canvas visualizer mockup */}
            <div className="flex-1 flex items-center justify-center relative bg-radial from-purple-900/20 to-slate-950 rounded-xl my-4 overflow-hidden border border-slate-900">
              {/* Overlay animated play indicators */}
              <div className="text-center z-10 space-y-2">
                <div onClick={() => setVideoPlaying(!videoPlaying)} className="w-14 h-14 rounded-full bg-purple-600/20 hover:bg-purple-600/40 border border-purple-500/50 flex items-center justify-center cursor-pointer mx-auto transition-transform active:scale-95">
                  <Play className={`h-6 w-6 text-purple-400 ${videoPlaying ? "animate-ping" : ""}`} />
                </div>
                <p className="text-[11px] text-slate-400">Clique para reproduzir criativo</p>
              </div>

              {/* Subtitle simulation Overlay */}
              {autoSubtitles && (
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-slate-950/80 border border-purple-500/20 text-white font-semibold text-xs py-1.5 px-4 rounded-lg backdrop-blur-md">
                  ✨ [Legenda IA] "O novo reposicionamento comercial da TecnoCorp começa hoje!"
                </div>
              )}
            </div>

            {/* Video Controls Bar */}
            <div className="flex justify-between items-center bg-slate-900/40 p-2.5 rounded-lg border border-slate-900 font-mono text-[11px]">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setVideoPlaying(!videoPlaying)} 
                  className="p-1 px-3 rounded-md bg-purple-600 hover:bg-purple-550 text-white transition-all text-xs"
                >
                  {videoPlaying ? "Pausar" : "Reproduzir"}
                </button>
                <span className="text-slate-400">00:00:{videoTimeline < 10 ? '0' + videoTimeline : videoTimeline} / 00:01:00</span>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => setVideoTimeline(0)} 
                  className="p-1.5 rounded-md hover:bg-slate-800 text-slate-400"
                  title="Reiniciar"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button 
                  onClick={() => {
                    if(!cuts.includes(videoTimeline)){
                      setCuts([...cuts, videoTimeline].sort((a,b)=>a-b));
                    }
                  }} 
                  className="p-1 px-2.5 rounded bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-amber-400 font-bold flex items-center gap-1 transition-all"
                >
                  <Scissors className="h-3.5 w-3.5" /> Cortar Frame
                </button>
              </div>
            </div>
          </div>

          {/* Video Tools Settings */}
          <div className="bg-white/50 dark:bg-slate-900/60 rounded-2xl border border-slate-205 dark:border-purple-500/10 p-5 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-800 dark:text-white pb-2 border-b border-slate-200 dark:border-slate-800">
                Processamento Audiovisual IA
              </h4>

              {/* Automatic Subtitles */}
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-100/50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-850">
                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Transcrição Inteligente</p>
                  <p className="text-[10px] text-slate-500">Gerar legendas automáticas com precisão Whisper.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer select-none">
                  <input 
                    type="checkbox" 
                    checked={autoSubtitles} 
                    onChange={(e)=>setAutoSubtitles(e.target.checked)} 
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-200 dark:bg-slate-800 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-600"></div>
                </label>
              </div>

              {/* Automated cuts and transitions with AI */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-purple-900/10 to-transparent border border-purple-500/15 space-y-3">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="h-4.5 w-4.5 text-purple-400 animate-spin" />
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-100">Super Corte de Silêncio IA</p>
                </div>
                <p className="text-[10px] text-slate-500">
                  Nosso modelo de rede neural remove ruídos de respiração e silêncios redundantes de vídeo em 2 cliques.
                </p>
                <button
                  type="button"
                  disabled={aiEditingStarted}
                  onClick={simulateAICuts}
                  className="w-full py-1.5 rounded-lg bg-purple-600 text-white font-bold text-xs hover:bg-purple-550 transition-all flex items-center justify-center gap-1"
                >
                  {aiEditingStarted ? "Analisando voz..." : "Executar Corte Inteligente"}
                </button>
              </div>
            </div>

            {/* Video Export */}
            <div className="space-y-2 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-505 dark:text-slate-400">Cortes Feitos:</span>
                <span className="font-mono text-purple-400 font-bold">{cuts.length} marcas</span>
              </div>
              <button 
                onClick={() => alert("Vídeo processado exportado com sucesso para a CDN da empresa e vinculado ao card do Kanban!")}
                className="w-full py-2 bg-linear-to-r from-purple-600 to-cyan-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 shadow-lg shadow-purple-600/20"
              >
                <Download className="h-4 w-4" /> Exportar Vídeo Final
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Editor 2: Image Module */}
      {activeSubTab === "imagem" && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left panel: Layers List */}
          <div className="bg-slate-900 text-slate-300 p-4 rounded-2xl border border-slate-800 space-y-4">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1">
              <Layers className="h-4 w-4 text-purple-400" />
              Camadas de Design (Layers)
            </h4>

            <div className="space-y-2">
              {[
                { id: 1, name: "Texto Principal: 'O Futuro é Agora'", type: "Texto" },
                { id: 2, name: "Foto Model / Primeiro Plano", type: "Imagem" },
                { id: 3, name: "Sombra Abstrata Gradiente", type: "Vetor" },
                { id: 4, name: "Background Industrial Purpura", type: "Fundo" }
              ].map((layer) => (
                <div 
                  key={layer.id}
                  onClick={() => setSelectedLayer(layer.id)}
                  className={`p-3 rounded-xl border text-xs cursor-pointer flex justify-between items-center transition-all ${
                    selectedLayer === layer.id 
                      ? "bg-purple-600/20 border-purple-500 text-white font-bold" 
                      : "bg-slate-950 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div>
                    <p>{layer.name}</p>
                    <span className="text-[9px] text-slate-500 font-mono">{layer.type}</span>
                  </div>
                  <input 
                    type="checkbox" 
                    defaultChecked 
                    className="rounded text-purple-500" 
                    onClick={(e)=>e.stopPropagation()}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Center Column: Design Canvas View */}
          <div className="lg:col-span-2 bg-slate-950 rounded-2xl border border-slate-850 p-6 flex flex-col justify-between h-[480px]">
            <div className="flex justify-between items-center text-xs text-slate-400">
              <span className="text-[10px] font-mono">Resolução: 1080 x 1920 (9:16)</span>
              <span className="p-1 px-2.5 rounded-full bg-purple-500/10 text-purple-400 font-bold">
                Template: {socialTemplate.split(" - ")[0]}
              </span>
            </div>

            {/* Design canvas simulator */}
            <div className="flex-1 my-5 rounded-xl border border-slate-900 bg-linear-to-b from-purple-950/20 to-slate-950 relative overflow-hidden flex items-center justify-center">
              {/* Abstract decorative shapes inside */}
              <div className="absolute inset-0 bg-radial from-purple-500/10 via-transparent to-transparent"></div>
              {selectedLayer === 2 && (
                <div className="absolute w-24 h-24 rounded-full border border-dashed border-purple-500/60 animate-spin"></div>
              )}

              {/* Foreground Image preview */}
              <div className="text-center z-10 space-y-3">
                <h5 className="text-2xl font-black text-white tracking-tight drop-shadow-lg">
                  O FUTURO DA TECNOLOGIA
                </h5>
                <p className="text-xs text-slate-400">Camadas Ativas em Tempo Real</p>
                {backgroundRemoved && (
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 text-[10px]" id="indicator-bg-removed">
                    ✂ Fundo Removido com IA
                  </span>
                )}
              </div>
            </div>

            {/* Adjustments slider */}
            <div className="grid grid-cols-2 gap-4 bg-slate-900/60 p-4 rounded-xl border border-slate-900 text-xs text-slate-400">
              <div>
                <label className="block mb-1">Brilho ({brightness}%)</label>
                <input 
                  type="range" 
                  min="50" 
                  max="150" 
                  value={brightness}
                  onChange={(e) => setBrightness(Number(e.target.value))}
                  className="w-full accent-purple-500"
                />
              </div>
              <div>
                <label className="block mb-1">Contraste ({contrast}%)</label>
                <input 
                  type="range" 
                  min="50" 
                  max="150" 
                  value={contrast}
                  onChange={(e) => setContrast(Number(e.target.value))}
                  className="w-full accent-purple-500"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Templates and Generation */}
          <div className="bg-white/50 dark:bg-slate-900/60 rounded-2xl border border-slate-205 dark:border-purple-500/10 p-5 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-800 dark:text-white pb-2 border-b border-slate-200 dark:border-slate-800">
                Templates e IA Generativa
              </h4>

              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Dimensão / Destino</label>
                <select
                  value={socialTemplate}
                  onChange={(e) => setSocialTemplate(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-lg p-2 text-xs text-slate-808 dark:text-white"
                >
                  <option value="Instagram Reels - 1080x1920">Instagram Reels - 10px x 19px</option>
                  <option value="Post Quadrado - 1080x1080">Post Quadrado - 1080 x 1080</option>
                  <option value="YouTube Banner - 2560x1440">YouTube Banner - 2560 x 1440</option>
                </select>
              </div>

              {/* Background remover */}
              <button
                onClick={simulateBackdropRemoval}
                className="w-full py-2.5 rounded-xl bg-purple-600/10 hover:bg-purple-650/20 border border-purple-500/30 text-purple-400 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
              >
                <Wand2 className="h-4 w-4 animate-bounce" /> Remover Fundo com IA
              </button>

              <div className="p-4 rounded-xl bg-slate-100/50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 text-xs space-y-2">
                <p className="font-bold text-slate-700 dark:text-slate-350 flex items-center gap-1">
                  <Sparkles className="h-4 w-4 text-purple-400 animate-spin" />
                  Pró-Filtros Rápidos IA
                </p>
                <div className="flex flex-wrap gap-1">
                  {["Preto e Branco", "Cyberpunk", "Vaporwave", "Cinematográfico", "Pop Art"].map((filter) => (
                    <button
                      key={filter}
                      onClick={() => alert(`Filtro "${filter}" aplicado à imagem atual!`)}
                      className="px-2 py-1 rounded bg-slate-200 dark:bg-slate-850 hover:bg-purple-600/20 hover:text-purple-400 text-[10px]"
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={() => alert("Criativo exportado e salvo na nuvem da Growth HQ!")}
              className="w-full py-2 bg-linear-to-r from-purple-600 to-cyan-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5"
            >
              <Download className="h-4 w-4" /> Exportar Imagem PNG
            </button>
          </div>
        </div>
      )}

      {/* Editor 3: Audio Module */}
      {activeSubTab === "audio" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Equalizer and Waveform display */}
          <div className="lg:col-span-2 bg-slate-950 rounded-2xl border border-slate-850 p-6 flex flex-col justify-between h-[450px]">
            <div className="flex justify-between items-center text-xs text-slate-400 border-b border-slate-900 pb-3">
              <span className="text-[10px] text-cyan-400 font-mono flex items-center gap-1">
                <Music className="h-4 w-4" /> Voz_Podcast_Tecnocorp_Raw.wav
              </span>
              <span className="font-mono text-[10px]">Taxa: 48.0 kHz, Estéreo</span>
            </div>

            {/* Equalizer Visualizer simulation */}
            <div className="flex-1 my-6 flex items-center justify-center gap-1 bg-slate-1000/60 rounded-xl border border-slate-900/60 p-4">
              {/* Dynamic waveform bars */}
              {[40, 60, 20, 80, 50, 90, 70, 30, 60, 95, 25, 45, 80, 10, 40, 75, 90, 30, 65, 85, 20, 50].map((height, index) => {
                const animSpeed = audioPlaying ? "animate-pulse" : "";
                return (
                  <div 
                    key={index} 
                    className={`flex-1 rounded-t bg-linear-to-t from-purple-600 to-cyan-400 min-w-[4px] ${animSpeed}`}
                    style={{ 
                      height: audioPlaying ? `${height}%` : `${height / 2}%`,
                      transition: "height 0.15s ease-in-out"
                    }}
                  ></div>
                );
              })}
            </div>

            {/* Audio controllers */}
            <div className="flex justify-between items-center bg-slate-900/40 p-3 rounded-xl border border-slate-900 font-mono text-[11px]">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setAudioPlaying(!audioPlaying)}
                  className="p-1 px-3.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs"
                >
                  {audioPlaying ? "Pausar" : "Ouvir Áudio"}
                </button>
                <div className="flex items-center gap-1 text-slate-400">
                  <Volume2 className="h-4 w-4" />
                  <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={volume} 
                    onChange={(e)=>setVolume(Number(e.target.value))}
                    className="w-16 accent-cyan-400"
                  />
                </div>
              </div>

              <span>02:14 / 04:30</span>
            </div>
          </div>

          {/* Filtering and Boost controls */}
          <div className="bg-white/50 dark:bg-slate-900/60 rounded-2xl border border-slate-205 dark:border-purple-500/10 p-5 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-800 dark:text-white pb-2 border-b border-slate-200 dark:border-slate-800">
                Filtros Dinâmicos de Áudio
              </h4>

              {/* Noise Reduction Toggle */}
              <div 
                onClick={() => {
                  setReducedNoise(!reducedNoise);
                  if(!reducedNoise) alert("Redução de Ruído por IA ativada! Ruídos de fundo foram filtrados.");
                }}
                className={`p-4 rounded-xl border text-xs cursor-pointer select-none transition-all ${
                  reducedNoise 
                    ? "bg-purple-600/15 border-purple-500 text-purple-400" 
                    : "bg-slate-100 dark:bg-slate-950 border-slate-200 dark:border-slate-850 text-slate-500 hover:border-slate-705"
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <p className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <VolumeX className="h-4 w-4 text-purple-400" />
                    Cancelamento de Ruído Reativo
                  </p>
                </div>
                <p className="text-[10px] text-slate-500">Isola e foca o sinal na voz principal, removendo ar-condicionado e ecos.</p>
              </div>

              {/* Voice Enhancement Toggle */}
              <div 
                onClick={() => {
                  setVocalBoost(!vocalBoost);
                  if(!vocalBoost) alert("Melhorador de Voz ativo! Ganho e brilho calibrados para qualidade de estúdio.");
                }}
                className={`p-4 rounded-xl border text-xs cursor-pointer select-none transition-all ${
                  vocalBoost 
                    ? "bg-cyan-500/10 border-cyan-500 text-cyan-400" 
                    : "bg-slate-100 dark:bg-slate-950 border-slate-200 dark:border-slate-855 text-slate-500 hover:border-slate-705"
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <p className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <Wand2 className="h-4 w-4 text-cyan-400" />
                    Vocal Studio Maximizer
                  </p>
                </div>
                <p className="text-[10px] text-slate-500">Insere equalização paramétrica inteligente para valorizar agudos e médios de fala.</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-100/50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 text-xs space-y-1.5">
                <p className="font-bold text-slate-700 dark:text-slate-300">Ajustes Rápidos</p>
                <div className="grid grid-cols-2 gap-1.5">
                  <button onClick={() => alert("Filtro DeEsser aplicado!")} className="p-1 px-2.5 rounded bg-slate-205 dark:bg-slate-850 text-[10px]">DeEsser (Sibilância)</button>
                  <button onClick={() => alert("Limitador de Pico fixado em -1dB!")} className="p-1 px-2.5 rounded bg-slate-205 dark:bg-slate-850 text-[10px]">Limitador (-1dB)</button>
                </div>
              </div>
            </div>

            <button
              onClick={() => alert("Áudio polido exportado com sucesso no formato WAV estéreo!")}
              className="w-full py-2.5 bg-linear-to-r from-purple-600 to-cyan-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1"
            >
              <Download className="h-4 w-4" /> Exportar Áudio Polido
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
