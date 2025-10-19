package it.fasanella.job_assignment.application;

import it.fasanella.job_assignment.adapters.memory.MemoryPetRepository;
import it.fasanella.job_assignment.common.errors.NotFoundException;
import it.fasanella.job_assignment.domain.Pet;
import it.fasanella.job_assignment.ports.PetRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PetService {

    private final PetRepository repository;

    public PetService(MemoryPetRepository repository) {
        this.repository = repository;
    }

    public Pet createPet(Pet pet) {
        return repository.save(pet);
    }

    public Pet getPet(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new NotFoundException("Pet not found: " + id));
    }

    public void deletePet(Long id) {
        if( !repository.existsById(id)) {
            throw new NotFoundException("Pet not found: " + id);
        }
        repository.deleteById(id);
    }

    public boolean existsPet(Long id) {
        return repository.existsById(id);
    }

    public List<Pet> getAllPets() {
        return repository.findAll();
    }

    public Pet updatePet(Long id, Pet pet) {
        Pet existing = repository.findById(id).orElse(null);
        if (existing == null) {
            throw new NotFoundException("Pet not found: " + id);
        }
        existing.setName(pet.getName());
        existing.setSpecies(pet.getSpecies());
        existing.setAge(pet.getAge());
        existing.setOwnerName(pet.getOwnerName());
        return repository.save(existing);
    }

}
