package com.ufrn.cinetracker.controller;

import com.ufrn.cinetracker.model.Filme;
import com.ufrn.cinetracker.repository.FilmeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/filmes")
@CrossOrigin(origins = "*")
public class FilmeController {

    @Autowired
    private FilmeRepository repository;

    @GetMapping
    public List<Filme> listarTodos() {
        return repository.findAll();
    }

    @PostMapping
    public Filme adicionar(@RequestBody Filme filme) {
        return repository.save(filme);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Filme> atualizar(@PathVariable Long id, @RequestBody Filme filmeAtualizado) {
        return repository.findById(id).map(filme -> {
            filme.setTitulo(filmeAtualizado.getTitulo());
            filme.setAno(filmeAtualizado.getAno());
            filme.setNota(filmeAtualizado.getNota());
            filme.setResenha(filmeAtualizado.getResenha());
            filme.setDiretor(filmeAtualizado.getDiretor());
            filme.setGenero(filmeAtualizado.getGenero());
            filme.setPoster(filmeAtualizado.getPoster());
            return ResponseEntity.ok(repository.save(filme));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        if (repository.existsById(id)) {
            repository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}