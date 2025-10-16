package it.fasanella.job_assignment.domain;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class Pet {

    private Long id;
    @NotBlank
    private String name;
    @NotBlank
    private String species;
    @Min(0)
    private Integer age;
    private String ownerName;

}
