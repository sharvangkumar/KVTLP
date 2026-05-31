package com.kvtlp.backend.program.controller;

import com.kvtlp.backend.program.dto.ProgramDTO;
import com.kvtlp.backend.program.service.ProgramService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/programs")
@Tag(name = "Program Management", description = "APIs for program management")
public class ProgramController {

    private final ProgramService programService;
    public ProgramController(ProgramService programService) {
        this.programService = programService;
    }


    @GetMapping("/{id}")
    @Operation(summary = "Get program by ID")
    public ResponseEntity<ProgramDTO> getProgramById(@PathVariable Long id) {
        return ResponseEntity.ok(programService.getProgramById(id));
    }

    @GetMapping
    @Operation(summary = "Get all programs")
    public ResponseEntity<List<ProgramDTO>> getAllPrograms() {
        return ResponseEntity.ok(programService.getAllPrograms());
    }

    @GetMapping("/teacher/{teacherId}")
    @Operation(summary = "Get programs by teacher ID")
    public ResponseEntity<List<ProgramDTO>> getProgramsByTeacherId(@PathVariable Long teacherId) {
        return ResponseEntity.ok(programService.getProgramsByTeacherId(teacherId));
    }

    @PostMapping
    @Operation(summary = "Create program")
    public ResponseEntity<ProgramDTO> createProgram(@RequestBody ProgramDTO programDTO) {
        ProgramDTO created = programService.createProgram(programDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update program")
    public ResponseEntity<Void> updateProgram(@PathVariable Long id, @RequestBody ProgramDTO programDTO) {
        programService.updateProgram(id, programDTO);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete program")
    public ResponseEntity<Void> deleteProgram(@PathVariable Long id) {
        programService.deleteProgram(id);
        return ResponseEntity.noContent().build();
    }

}
