import { StyleSheet, Text, View } from "react-native";
import Header from "../components/Header.jsx";
import { colors } from "../../theme.js";

export default function AboutAppScreen() {

    return (
        <>
            <Header screenName='About App' />
            <View style={{backgroundColor: colors.background, height: '100%'}}>

                <View style={styles.item}>
                    <Text style={styles.logo}>&#128214;</Text>
                </View>
                <View style={styles.item}>
                    <Text style={styles.text}>App version: 1.0.0</Text>
                </View>
            </View>

        </>
    );
}

const styles = StyleSheet.create({
    item: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 50
    },
    logo: {
        fontSize: 200,
    },
    text: {
        color: colors.text
    }
})