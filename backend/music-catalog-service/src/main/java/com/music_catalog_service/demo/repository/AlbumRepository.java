
package com.music_catalog_service.demo.repository;

import com.music_catalog_service.demo.enums.AlbumStatus;
import com.music_catalog_service.demo.enums.MusicGenre;
import com.music_catalog_service.demo.enums.MusicLanguage;
import com.music_catalog_service.demo.model.Album;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AlbumRepository extends JpaRepository<Album, Long> {

    List<Album> findByTitleContainingIgnoreCase(String title);

    List<Album> findByStatusOrderByReleaseDateDesc(AlbumStatus status);

    List<Album> findByStatusAndGenreOrderByReleaseDateDesc(
            AlbumStatus status, MusicGenre genre);

    List<Album> findByStatusAndLanguageOrderByReleaseDateDesc(
            AlbumStatus status, MusicLanguage language);

    List<Album> findByStatusAndGenreAndLanguageOrderByReleaseDateDesc(
            AlbumStatus status, MusicGenre genre, MusicLanguage language);

    Page<Album> findByStatus(AlbumStatus status, Pageable pageable);

    Page<Album> findByStatusAndGenre(
            AlbumStatus status, MusicGenre genre, Pageable pageable);

    Page<Album> findByStatusAndLanguage(
            AlbumStatus status, MusicLanguage language, Pageable pageable);

    Page<Album> findByStatusAndGenreAndLanguage(
            AlbumStatus status, MusicGenre genre,
            MusicLanguage language, Pageable pageable);
}
