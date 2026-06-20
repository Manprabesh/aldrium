import { StyleSheet, Text, View } from "react-native";

type errorParam = {
    body: string,
}

const ErrorHandler = (err: errorParam) => {
    console.log("error param", err);
    return (
        <View style={styles.errorBody}>
            <Text style={styles.textColor}>{err.body}</Text>
        </View>
    )
}

const styles = StyleSheet.create({
    errorBody: {
        marginBottom: 10,
    },
    textColor: {
        color: "red",
        textAlign:"center"
    }
});
export default ErrorHandler;