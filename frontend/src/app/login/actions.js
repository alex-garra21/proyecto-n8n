'use server';

export async function loginAction(username, password) {
    try {
        const response = await fetch('http://127.0.0.1:5678/webhook/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                action: 'login',
                username: username,
                password: password
            }),
            cache: 'no-store'
        });

        if (!response.ok) {
            return { success: false, message: `Error de servidor: ${response.status}` };
        }

        const textData = await response.text();

        // Imprimimos en consola exactamente qué está viajando por los cables para verlo en la terminal
        console.log("==========================================");

        if (!textData || textData.trim() === "") {
            console.log("⚠️ ATENCIÓN: ¡n8n respondió un 200 OK pero el cuerpo vino completamente VACÍO!");
            return { success: false, message: "El servidor de automatización devolvió una respuesta vacía." };
        }

        console.log("Content data crudo recibido de n8n:", textData);
        console.log("==========================================");

        const data = JSON.parse(textData.trim());
        if (data && (data.success === true || data.success === 'true')) {
            if (!data.user) {
                data.user = {};
            }
            if (!data.user.username) {
                data.user.username = data.username || username;
            }
            if (!data.user.role) {
                data.user.role = data.role || (username.toLowerCase() === 'alex' ? 'administrador' : 'vendedor');
            }
        }
        return data;
    } catch (error) {
        console.error("Error en Server Action:", error);
        return { success: false, message: "No se pudo conectar con el servidor de automatización." };
    }
}
