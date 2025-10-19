package it.fasanella.job_assignment.api;

import it.fasanella.job_assignment.api.dto.PetMapper;
import it.fasanella.job_assignment.api.dto.PetRequest;
import it.fasanella.job_assignment.api.dto.PetResponse;
import it.fasanella.job_assignment.application.PetService;
import it.fasanella.job_assignment.domain.Pet;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/pets")
public class PetController {

    private final PetService service;
    private final PetMapper mapper;

    public PetController(PetService service, PetMapper mapper) {
        this.service = service;
        this.mapper = mapper;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PetResponse createPet(@Valid @RequestBody PetRequest req) {
        Pet saved = service.createPet(mapper.toDomain(req));
        return mapper.toResponse(saved);
    }

    @PutMapping("/{id}")
    @ResponseStatus(HttpStatus.OK)
    public PetResponse update(@PathVariable Long id, @Valid @RequestBody PetRequest req) {
        Pet updated = service.updatePet(id, mapper.toDomain(req));
        return mapper.toResponse(updated);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.deletePet(id);
    }

    @GetMapping("/{id}")
    @ResponseStatus(HttpStatus.OK)
    public PetResponse getPet(@PathVariable Long id) {
        Pet pet = service.getPet(id);
        return mapper.toResponse(pet);
    }

    @GetMapping
    @ResponseStatus(HttpStatus.OK)
    public List<PetResponse> getAllPets() {
        return service.getAllPets().stream().map(mapper::toResponse).toList();
    }
}
