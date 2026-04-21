const functions = require("firebase-functions");
const admin = require("firebase-admin");
admin.initializeApp();

exports.createManagerAccount = functions.https.onCall(async (request) => {
    // 1. REATIVANDO A SEGURANÇA: Bloqueia chamadas de quem não está logado no App
    if (!request.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Acesso negado: Apenas administradores logados.');
    }

    const data = request.data;
    // ... resto do código try/catch que já funciona ...

    try {
        // 1. Cria o usuário no Auth
        const userRecord = await admin.auth().createUser({
            email: data.email,
            password: data.password,
            displayName: data.name,
        });

        // 2. Cria o perfil no Firestore
        await admin.firestore().collection('profiles').doc(userRecord.uid).set({
            id: userRecord.uid,
            email: data.email,
            name: data.name,
            phone: data.phone,
            cpf: data.cpf,
            condo_id: data.condo_id,
            type: 'manager',
            verified: true,
            created_at: new Date().toISOString()
        });

        return { success: true, uid: userRecord.uid };
    } catch (error) {
        throw new functions.https.HttpsError('internal', error.message);
    }
});

exports.sendGlobalPushNotification = functions.https.onCall(async (request) => {
    if (!request.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Acesso negado.');
    }

    const { title, body, type } = request.data;

    const message = {
        notification: {
            title: type === 'alert' ? `🚨 ${title}` : `📢 ${title}`,
            body: body
        },
        topic: "all_users", // Envia para todos inscritos no tópico
        android: { priority: "high" },
        apns: { payload: { aps: { sound: "default" } } }
    };

    try {
        await admin.messaging().send(message);
        return { success: true };
    } catch (error) {
        console.error("Erro ao enviar push:", error);
        throw new functions.https.HttpsError('internal', error.message);
    }
});