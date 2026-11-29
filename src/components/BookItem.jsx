import { Image, StyleSheet, Text, View } from "react-native";
// import { colors } from "../../theme.js";
import { useTranslation } from "react-i18next";
import { UserSettingsContext } from "../contexts/auth/UserSettingsContext.js";
import { use } from "react";



export default function BookItem({
    inputPath,
    title,
    author,
    status,
    imageUrl,
    rating
}) {
    const stars = '⭐'.repeat(rating);
    const { t, i18n } = useTranslation()
const { colors } = use(UserSettingsContext);

    const statusMap = {
        'want-to-read': `${t('wantToRead')}`,
        'read': `${t('read')}`,
        'reading': `${t('reading')}`
    }


    return (
        <View style={[styles.card, { paddingBottom: i18n.language === 'bg' && 30, backgroundColor: colors.surface }]} >
            <Image source={{ uri: imageUrl }} style={styles.image} />


            <Text numberOfLines={1} style={[styles.title, { fontSize: inputPath === 'myBooks' ? 15 : 10, color: colors.muted }]}>{title}</Text>

            <Text style={{ fontSize: inputPath === 'myBooks' ? 13 : 9, color: colors.text }}>{t('author')}: <Text style={[styles.author, { fontSize: inputPath === 'myBooks' ? 15 : 9, color: colors.muted }]}>{author}</Text></Text>

            <Text style={{ fontSize: inputPath === 'myBooks' ? 13 : 10, color: colors.text }}>{t('rating')}: <Text style={{ fontSize: 12 }}>{stars}</Text></Text>

            <View style={[styles.statusCtn, { backgroundColor: statusMap[status] === 'Want to Read' ? colors.softPurple : colors.green }]}>
                <Text style={[styles.status, { color: statusMap[status] === 'Want to Read' ? colors.primary : colors.greenText }]}>{statusMap[status]}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    image: {
        width: '100%',
        height: 160
    },
    card: {
        gap: 12,
        padding: 15,
        width: '100%',
    },
    statusCtn: {
        alignSelf: 'flex-start',
        paddingHorizontal: 9,
        paddingVertical: 5,
        borderRadius: 12,
        marginTop: 9,
    },
    author: {
        fontSize: 10,
        marginTop: 3
    },
    title: {
        fontWeight: '800',
        fontSize: 8,
        marginTop: 10,
        overflow: 'hidden',
        textAlign: 'center'
    },
    status: {
        fontSize: 10,
        fontWeight: '700',
    },
    titleStarsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between'
    },

}

)

