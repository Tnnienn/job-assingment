package it.fasanella.job_assignment.api.dto;

import lombok.Data;

@Data
public class PetResponse {

    private Long id;
    private String name;
    private String species;
    private Integer age;
    private String ownerName;

}
