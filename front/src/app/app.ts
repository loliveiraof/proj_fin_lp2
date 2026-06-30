import { Component, signal, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { debounceTime, distinctUntilChanged, filter } from 'rxjs/operators';

export interface Filme {
  id?: number;
  titulo: string;
  ano: number;
  nota: number;
  resenha: string;
  diretor: string;
  genero: string;
  poster?: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ReactiveFormsModule, HttpClientModule],
  template: `
    <div class="min-h-screen bg-[#14181c] text-[#899aa9] font-sans pb-10">
      <header class="bg-[#14181c] border-b border-[#2c3440] p-4 sticky top-0 z-20">
        <div class="max-w-5xl mx-auto flex justify-between items-center">
          <h1 class="text-2xl font-black text-white tracking-tighter">
            CINE<span class="text-[#00e054]">TRACKER</span>
          </h1>
          <button 
            (click)="abrirModal()"
            class="bg-[#00e054] hover:bg-[#00c04b] text-white text-sm font-bold py-1.5 px-4 rounded transition-colors shadow-lg uppercase tracking-wide">
            + Registar
          </button>
        </div>
      </header>

      <main class="max-w-5xl mx-auto p-4 py-8">
        <div class="flex items-center justify-between mb-4 border-b border-[#2c3440] pb-2">
          <h2 class="text-sm font-semibold text-[#899aa9] uppercase tracking-widest">Filmes Assistidos</h2>
          <span class="text-white text-xs font-bold">{{ filmes().length }} Filmes</span>
        </div>

        <div class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 sm:gap-4">
          @for (filme of filmes(); track filme.id) {
            <div class="relative aspect-[2/3] rounded overflow-hidden border border-[#2c3440] group bg-[#2c3440] cursor-pointer hover:border-[#00e054] transition-colors">
              <img [src]="filme.poster" [alt]="filme.titulo" class="w-full h-full object-cover" onerror="this.src='https://via.placeholder.com/200x300?text=Sem+Poster'">
              
              <div class="absolute top-2 right-2 bg-[#14181c]/80 text-[#00e054] text-[10px] font-bold px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity z-10">
                {{ '★'.repeat(filme.nota) }}
              </div>

              <div class="absolute inset-0 bg-[#14181c]/90 opacity-0 group-hover:opacity-100 transition-opacity p-3 flex flex-col justify-between">
                <div>
                  <h3 class="text-white text-sm font-bold line-clamp-3">{{ filme.titulo }}</h3>
                  <p class="text-[#899aa9] text-xs">{{ filme.ano }}</p>
                </div>
                <div class="flex flex-col gap-1.5">
                  <button (click)="editarFilme(filme)" class="w-full bg-[#2c3440] hover:bg-[#445566] text-white text-xs py-1.5 rounded">Editar</button>
                  <button (click)="deletarFilme(filme.id!)" class="w-full bg-red-900/40 hover:bg-red-600 text-white text-xs py-1.5 rounded">Eliminar</button>
                </div>
              </div>
            </div>
          }
        </div>
      </main>

      @if (mostrarModal()) {
        <div class="fixed inset-0 bg-[#14181c]/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div class="bg-[#1c2228] rounded-lg border border-[#2c3440] shadow-2xl w-full max-w-lg p-6">
            <h3 class="text-lg font-bold text-white mb-4 uppercase">{{ filmeEmEdicao() ? 'Editar Filme' : 'Registar Filme' }}</h3>
            
            <form [formGroup]="filmeForm" (ngSubmit)="salvarFilme()" class="flex flex-col gap-4 relative">
              <div>
                <label class="block text-xs font-semibold text-[#899aa9] uppercase mb-1">Título</label>
                <input type="text" formControlName="titulo" class="w-full bg-[#2c3440] border-none rounded px-3 py-2 text-white focus:ring-1 focus:ring-[#00e054] outline-none">
                
                @if (sugestoes().length > 0 && !filmeEmEdicao()) {
                  <ul class="absolute z-50 w-full bg-[#2c3440] mt-1 rounded shadow-xl border border-[#3c4450] max-h-48 overflow-y-auto">
                    @for (sug of sugestoes(); track sug.id) {
                      <li (click)="selecionarSugestao(sug)" class="px-3 py-2 text-white text-sm hover:bg-[#00e054] cursor-pointer">
                        {{ sug.title }} ({{ sug.release_date?.substring(0,4) }})
                      </li>
                    }
                  </ul>
                }
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input type="text" formControlName="diretor" placeholder="Diretor" class="bg-[#14181c] border border-[#2c3440] p-2 rounded text-white text-sm focus:ring-1 focus:ring-[#00e054] outline-none">
                <input type="text" formControlName="genero" placeholder="Gênero" class="bg-[#14181c] border border-[#2c3440] p-2 rounded text-white text-sm focus:ring-1 focus:ring-[#00e054] outline-none">
              </div>

              <div class="grid grid-cols-2 gap-4">
                <input type="number" formControlName="ano" placeholder="Ano" class="bg-[#14181c] border border-[#2c3440] p-2 rounded text-white text-sm focus:ring-1 focus:ring-[#00e054] outline-none">
                <select formControlName="nota" class="bg-[#2c3440] p-2 rounded text-white text-sm outline-none">
                  <option [value]="5">★★★★★ (5)</option>
                  <option [value]="4">★★★★ (4)</option>
                  <option [value]="3">★★★ (3)</option>
                  <option [value]="2">★★ (2)</option>
                  <option [value]="1">★ (1)</option>
                </select>
              </div>

              <textarea formControlName="resenha" placeholder="Sua resenha..." rows="3" class="w-full bg-[#2c3440] p-2 rounded text-white text-sm outline-none"></textarea>

              <div class="flex justify-end gap-3 mt-2">
                <button type="button" (click)="fecharModal()" class="text-[#899aa9] uppercase text-xs font-bold">Cancelar</button>
                <button type="submit" [disabled]="filmeForm.invalid" class="bg-[#00e054] disabled:opacity-50 text-white px-6 py-2 rounded uppercase text-xs font-bold">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      }
    </div>
  `
})
export class App implements OnInit {
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);
  private tmdbApiKey = '2e8bdd2e0ecc0a19d2027c621b0ed2e6';
  private apiUrl = 'http://localhost:8080/filmes';

  filmes = signal<Filme[]>([]);
  mostrarModal = signal(false);
  filmeEmEdicao = signal<Filme | null>(null);
  sugestoes = signal<any[]>([]);

  filmeForm: FormGroup = this.fb.group({
    titulo: ['', Validators.required],
    ano: ['', Validators.required],
    nota: [5],
    resenha: [''],
    diretor: [''],
    genero: [''],
    poster: ['']
  });

  ngOnInit() {
    this.carregarFilmes();
    this.filmeForm.get('titulo')?.valueChanges
      .pipe(
        debounceTime(400), 
        distinctUntilChanged(),
        filter(val => typeof val === 'string' && val.length >= 3 && !this.filmeEmEdicao())
      )
      .subscribe(val => this.buscarSugestoes(val));
  }

  carregarFilmes() {
    this.http.get<Filme[]>(this.apiUrl).subscribe(dados => this.filmes.set(dados));
  }

  async buscarSugestoes(termo: string) {
    const res = await fetch(`https://api.themoviedb.org/3/search/movie?api_key=${this.tmdbApiKey}&query=${encodeURIComponent(termo)}&language=pt-BR`);
    const data = await res.json();
    this.sugestoes.set(data.results?.slice(0, 5) || []);
  }

  async selecionarSugestao(f: any) {
    this.sugestoes.set([]);
    const det = await (await fetch(`https://api.themoviedb.org/3/movie/${f.id}?api_key=${this.tmdbApiKey}&language=pt-BR&append_to_response=credits`)).json();
    
    this.filmeForm.patchValue({
      titulo: f.title,
      ano: f.release_date?.substring(0, 4),
      diretor: det.credits?.crew?.find((c: any) => c.job === 'Director')?.name || 'N/A',
      genero: det.genres?.map((g: any) => g.name).join(', ') || 'N/A',
      poster: f.poster_path ? `https://image.tmdb.org/t/p/w500${f.poster_path}` : ''
    }, { emitEvent: false });
  }

  salvarFilme() {
    const vals = this.filmeForm.value;
    if (this.filmeEmEdicao()) {
      this.http.put(`${this.apiUrl}/${this.filmeEmEdicao()?.id}`, vals).subscribe(() => { this.carregarFilmes(); this.fecharModal(); });
    } else {
      this.http.post(this.apiUrl, vals).subscribe(() => { this.carregarFilmes(); this.fecharModal(); });
    }
  }

  deletarFilme(id: number) { 
    this.http.delete(`${this.apiUrl}/${id}`).subscribe(() => this.carregarFilmes()); 
  }
  
  abrirModal() { 
    this.filmeEmEdicao.set(null); 
    this.filmeForm.reset({ nota: 5 }); 
    this.mostrarModal.set(true); 
  }
  
  fecharModal() { this.mostrarModal.set(false); this.sugestoes.set([]); }
  
  editarFilme(filme: Filme) { 
    this.filmeEmEdicao.set(filme); 
    this.filmeForm.patchValue(filme); 
    this.mostrarModal.set(true); 
  }
}