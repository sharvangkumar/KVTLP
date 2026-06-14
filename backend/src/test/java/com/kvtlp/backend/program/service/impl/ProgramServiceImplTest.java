package com.kvtlp.backend.program.service.impl;

import com.kvtlp.backend.common.exception.ResourceNotFoundException;
import com.kvtlp.backend.program.dto.ProgramDTO;
import com.kvtlp.backend.program.entity.Program;
import com.kvtlp.backend.program.repository.ProgramRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("ProgramServiceImpl Tests")
public class ProgramServiceImplTest {

    @Mock
    private ProgramRepository programRepository;

    @InjectMocks
    private ProgramServiceImpl programService;

    private ProgramDTO buildProgramDTO(String title, Long teacherId, LocalDateTime start, LocalDateTime end) {
        ProgramDTO dto = new ProgramDTO();
        dto.setTitle(title);
        dto.setDescription("Intro course");
        dto.setTeacherId(teacherId);
        dto.setStartDate(start);
        dto.setEndDate(end);
        return dto;
    }

    // ---- createProgram ----

    @Test
    @DisplayName("Should create a program and return the saved DTO")
    void testCreateProgram_Success() {
        LocalDateTime start = LocalDateTime.of(2026, 6, 1, 0, 0);
        LocalDateTime end = LocalDateTime.of(2026, 12, 1, 0, 0);
        ProgramDTO dto = buildProgramDTO("Spring Boot 101", 2L, start, end);

        when(programRepository.save(any(Program.class))).thenAnswer(inv -> {
            Program p = inv.getArgument(0);
            p.setId(10L);
            p.setCreatedAt(LocalDateTime.of(2026, 6, 14, 0, 0));
            p.setUpdatedAt(LocalDateTime.of(2026, 6, 14, 0, 0));
            return p;
        });

        ProgramDTO result = programService.createProgram(dto);

        assertNotNull(result);
        assertEquals(10L, result.getId());
        assertEquals("Spring Boot 101", result.getTitle());
        assertEquals("Intro course", result.getDescription());
        assertEquals(2L, result.getTeacherId());
        assertEquals(start, result.getStartDate());
        assertEquals(end, result.getEndDate());
        assertNotNull(result.getCreatedAt());
        assertNotNull(result.getUpdatedAt());

        verify(programRepository, times(1)).save(any(Program.class));
    }

    // ---- updateProgram ----

    @Test
    @DisplayName("Should update an existing program's fields and save it")
    void testUpdateProgram_Success() {
        Program existing = new Program();
        existing.setId(1L);
        existing.setTitle("Old Title");
        existing.setDescription("Old description");
        existing.setTeacherId(2L);
        existing.setStartDate(LocalDateTime.of(2026, 1, 1, 0, 0));
        existing.setEndDate(LocalDateTime.of(2026, 2, 1, 0, 0));

        when(programRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(programRepository.save(any(Program.class))).thenAnswer(inv -> inv.getArgument(0));

        LocalDateTime newStart = LocalDateTime.of(2026, 6, 1, 0, 0);
        LocalDateTime newEnd = LocalDateTime.of(2026, 12, 1, 0, 0);
        ProgramDTO dto = buildProgramDTO("New Title", 3L, newStart, newEnd);

        programService.updateProgram(1L, dto);

        verify(programRepository, times(1)).save(argThat(p ->
                p.getId().equals(1L)
                        && p.getTitle().equals("New Title")
                        && p.getDescription().equals("Intro course")
                        && p.getTeacherId().equals(3L)
                        && p.getStartDate().equals(newStart)
                        && p.getEndDate().equals(newEnd)
        ));
    }

    @Test
    @DisplayName("Should throw ResourceNotFoundException when updating a non-existent program")
    void testUpdateProgram_NotFound_ThrowsResourceNotFound() {
        when(programRepository.findById(1L)).thenReturn(Optional.empty());

        ProgramDTO dto = buildProgramDTO("New Title", 3L, LocalDateTime.now(), LocalDateTime.now().plusDays(1));

        assertThrows(ResourceNotFoundException.class, () -> programService.updateProgram(1L, dto));

        verify(programRepository, never()).save(any());
    }

    // ---- deleteProgram ----

    @Test
    @DisplayName("Should delete an existing program")
    void testDeleteProgram_Success() {
        Program existing = new Program();
        existing.setId(1L);
        existing.setTitle("Spring Boot 101");

        when(programRepository.findById(1L)).thenReturn(Optional.of(existing));

        programService.deleteProgram(1L);

        verify(programRepository, times(1)).delete(existing);
    }

    @Test
    @DisplayName("Should throw ResourceNotFoundException when deleting a non-existent program")
    void testDeleteProgram_NotFound_ThrowsResourceNotFound() {
        when(programRepository.findById(1L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> programService.deleteProgram(1L));

        verify(programRepository, never()).delete(any());
    }

}
