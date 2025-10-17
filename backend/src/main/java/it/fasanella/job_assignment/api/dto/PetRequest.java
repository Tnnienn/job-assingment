package it.fasanella.job_assignment.api.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class PetRequest {

    @NotBlank
    private String name;
    @NotBlank
    private String species;
    @Min(0)
    private Integer age;
    private String ownerName;
}
