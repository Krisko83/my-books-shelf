import { getErrorMessage } from '../utils/error.utils.js';
import { api } from './api.js'

export async function createBook(bookData) {

    try {
        const response = await api.post('/books', bookData)

        return response;
    } catch (err) {

        throw new Error(getErrorMessage(err))

    }
}

export async function getAllBooks(user_id) {
    try {
        const response = await api.get(`/books?user_id=eq.${user_id}&order=created_at.desc`)

        return response.data;
    } catch (err) {
        throw new Error(getErrorMessage(err))

    }
}

export async function getFavoriteBooks(params) {
    try {
        const response = await api.get(`/books`, params)

        return response.data;
    } catch (err) {
        throw new Error(getErrorMessage(err))

    }
}

export async function getLastFourBooks(user_id) {
    try {
        const response = await api.get(`/books?user_id=eq.${user_id}&order=created_at.desc&limit=4`)

        return response.data;
    } catch (err) {
        throw new Error(getErrorMessage(err))

    }
}

export async function getBookById(bookId) {
    try {
        const response = await api.get(`/books?id=eq.${bookId}`)

        return response.data;
    } catch (err) {
        throw new Error(getErrorMessage(err))

    }
}

export async function updateBook(bookId, bookData, userId) {
    try {
        const response = await api.patch(`/books?id=eq.${bookId}&user_id=eq.${userId}`, bookData)

        return response.data;
    } catch (err) {
        throw new Error(getErrorMessage(err))

    }
}

export async function deleteBook(bookId, userId) {
    try {
        const response = await api.delete(`/books?id=eq.${bookId}&user_id=eq.${userId}`)

        return response.data;
    } catch (err) {
        throw new Error(getErrorMessage(err))

    }
}

export async function searchBook(user_id, word) {
    try {
        const response = await api.get(`/books?user_id=eq.${user_id}&or=(title.ilike.*${word}*,author.ilike.*${word}*,genre.ilike.*${word}*,genreBg.ilike.*${word}*)&order=created_at.desc`)

        return response.data;
    } catch (err) {
        throw new Error(getErrorMessage(err))

    }
}

export async function sortBooks(user_id, sortStatus) {
    try {
        const response = await api.get(`/books?user_id=eq.${user_id}&status=ilike.${sortStatus}&order=created_at.desc`)

        return response.data;
    } catch (err) {
        throw new Error(getErrorMessage(err))

    }
}


export async function getAllUsersBooks(user_id) {
    try {
        const response = await api.get(`/books?user_id=neq.${user_id}&order=created_at.desc`)

        return response.data;
    } catch (err) {
        throw new Error(getErrorMessage(err))

    }
}

export async function searchUsersBook(user_id, word, sortBy, order) {
  
    try {
        const response = await api.get(`/books?user_id=neq.${user_id}&or=(title.ilike.*${word}*,author.ilike.*${word}*,genre.ilike.*${word}*,genreBg.ilike.*${word}*)${sortBy !== '' ? `&order=${sortBy}.${order}` : null}`)

        return response.data;
    } catch (err) {
        throw new Error(getErrorMessage(err))

    }
}


export async function addToFavorite(book_id) {

    try {
        const result = await api.post('/favorites', { book_id })

        return result.data
    } catch (err) {
        throw new Error(getErrorMessage(err))
    }
}

export async function removeFromFavorite(user_id, book_id) {

    try {
        const result = await api.delete(`/favorites?user_id=eq.${user_id}&book_id=eq.${book_id}`)

        return result.data
    } catch (err) {
        throw new Error(getErrorMessage(err))
    }
}

export async function getFavorites(user_id) {

    try {
        const result = await api.get(`/favorites?user_id=eq.${user_id}`)

        return result.data
    } catch (err) {
        throw new Error(getErrorMessage(err))
    }
}