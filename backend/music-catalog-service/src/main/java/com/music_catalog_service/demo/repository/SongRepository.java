package com.music_catalog_service.demo.repository;
import com.music_catalog_service.demo.enums.MusicGenre;
import com.music_catalog_service.demo.enums.MusicLanguage;
import com.music_catalog_service.demo.enums.SongStatus;
import com.music_catalog_service.demo.model.Song;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SongRepository extends JpaRepository<Song, Long> {

    List<Song> findByTitleContainingIgnoreCase(String title);

    List<Song> findByStatusOrderByReleaseDateDesc(SongStatus status);

    List<Song> findByStatusAndGenreOrderByReleaseDateDesc(
            SongStatus status, MusicGenre genre);

    List<Song> findByStatusAndLanguageOrderByReleaseDateDesc(
            SongStatus status, MusicLanguage language);

    List<Song> findByStatusAndGenreAndLanguageOrderByReleaseDateDesc(
            SongStatus status, MusicGenre genre, MusicLanguage language);

    List<Song> findByStatusAndTitleContainingIgnoreCase(
            SongStatus status, String title);

    Page<Song> findByStatus(SongStatus status, Pageable pageable);

    Page<Song> findByStatusAndGenre(
            SongStatus status, MusicGenre genre, Pageable pageable);

    Page<Song> findByStatusAndLanguage(
            SongStatus status, MusicLanguage language, Pageable pageable);

    Page<Song> findByStatusAndGenreAndLanguage(
            SongStatus status, MusicGenre genre,
            MusicLanguage language, Pageable pageable);

    Page<Song> findByStatusAndTitleContainingIgnoreCase(
            SongStatus status, String title, Pageable pageable);

    List<Song> findByStatusOrderByCreatedAtDesc(SongStatus status);

}