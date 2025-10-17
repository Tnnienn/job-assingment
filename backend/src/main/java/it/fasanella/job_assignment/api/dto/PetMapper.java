package it.fasanella.job_assignment.api.dto;

import it.fasanella.job_assignment.domain.Pet;
import org.springframework.stereotype.Service;

@Service
public class PetMapper {

    public Pet toDomain(PetRequest req) {
        Pet p = new Pet();
        p.setName(req.getName());
        p.setSpecies(req.getSpecies());
        p.setAge(req.getAge());
        p.setOwnerName(req.getOwnerName());
        return p;
    }

    public PetResponse toResponse(Pet pet) {
        PetResponse res = new PetResponse();
        res.setId(pet.getId());
        res.setName(pet.getName());
        res.setSpecies(pet.getSpecies());
        res.setAge(pet.getAge());
        res.setOwnerName(pet.getOwnerName());
        return res;
    }
}
