import { useTranslation } from "react-i18next"


export default function useMapping() {
    const { t } = useTranslation()

    const statusMap = {
        'want-to-read': `${t('wantToRead')}`,
        'read': `${t('read')}`,
        'reading': `${t('reading')}`
    }


    const genreMap = {
        'action': `${t('action')}`,
        'comedy': `${t('comedy')}`,
        'drama': `${t('drama')}`,
        'horror': `${t('horror')}`,
        'romance': `${t('romance')}`,
        'fantasy': `${t('fantasy')}`,
        'science-fiction': `${t('scienceFiction')}`,
        'mystery': `${t('mystery')}`,
        'crime': `${t('crime')}`,
        'other': `${t('other')}`
    }

    const genreToBg = {
        'action': 'Екшън',
        'comedy': 'Комедия',
        'drama': 'Драма',
        'horror': 'Ужаси',
        'romance': 'Романтика',
        'fantasy': 'Фантастика',
        'science-fiction': 'Научна-фантастика',
        'mystery': 'Мистерий',
        'crime': 'Криминални',
        'other': 'Други',
    }


    return { genreMap, statusMap, genreToBg }
}