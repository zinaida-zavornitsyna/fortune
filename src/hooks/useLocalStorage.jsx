import { useEffect, useState } from "react";

function useLocalStorage(key, initialValue) {
    const [value, storedValue] = useState(() => {
        try {
            const item = window.localStorage.getItem(key)
            return item ? JSON.parse(item) : initialValue
        } catch (error) {
            console.error('Ошибка чтения из localStorage:', error)
            return initialValue
        }
    })

    useEffect(() => {
        try {
            window.localStorage.setItem(key, JSON.stringify(storedValue))
        } catch (error) {
            console.error('Ошибка записи в localStorage:', error)
        }
    }, [key, value])
    return [value, storedValue]
}

export default useLocalStorage