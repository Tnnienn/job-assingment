package it.fasanella.job_assignment.adapters.memory;

import it.fasanella.job_assignment.domain.Pet;
import it.fasanella.job_assignment.ports.PetRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@Repository
public class MemoryPetRepository implements PetRepository {

    private final Map<Long, Pet> store = new ConcurrentHashMap<>();
    private final AtomicLong seq = new AtomicLong(1);

    @Override
    public Pet save(Pet pet) {
        if (pet.getId() == null) {
            pet.setId(seq.incrementAndGet());
        }
        Pet clone = clone(pet);
        store.put(pet.getId(), clone);
        return clone;
    }

    @Override
    public Optional<Pet> findById(Long id) {
        Pet pet = store.get(id);
        return Optional.ofNullable(pet == null ? null : clone(pet));
    }

    @Override
    public List<Pet> findAll() {
        return store.values().stream().map(this::clone).toList();
    }

    @Override
    public void deleteById(Long id) {
        store.remove(id);
    }

    @Override
    public boolean existsById(Long id) {
        return store.containsKey(id);
    }

    public Pet clone(Pet src) {
        Pet dest = new Pet();
        dest.setId(src.getId());
        dest.setName(src.getName());
        dest.setSpecies(src.getSpecies());
        dest.setAge(src.getAge());
        dest.setOwnerName(src.getOwnerName());
        return dest;
    }
}
