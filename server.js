import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { ManagementClient } from 'auth0';

dotenv.config();

const app = express();
const PORT = 4000;

// Initialize the Auth0 Management Client with M2M credentials
const auth0 = new ManagementClient({
  domain: process.env.AUTH0_M2M_DOMAIN,
  clientId: process.env.AUTH0_M2M_CLIENT_ID,
  clientSecret: process.env.AUTH0_M2M_CLIENT_SECRET,
  audience: `https://${process.env.AUTH0_M2M_DOMAIN}/api/v2/`,
  protocol: 'https' 
});

// CORS Configuration
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// API Endpoint for creating a new user
app.post('/api/users', async (req, res) => {
    
    // Retrieve data from the frontend form
    const { email, password, roleId } = req.body; 

    if (!email || !password || !roleId) {
        return res.status(400).json({ 
            message: "Error: Email, password, and role are required.", 
            errorCode: "missing_fields"
        });
    }

    let newUser; // Declared outside try block for scope access

    try {
        // 1. Create the user
        newUser = await auth0.users.create({
            email: email,
            password: password,
            connection: "Username-Password-Authentication",
            email_verified: true, 
        });

    } catch (createError) {
        // Handle errors that prevent user creation (409 Conflict, PasswordStrength)
        let errorMessage = "Unknown server error.";
        
        console.error("❌ Critical error during user creation:", createError);

        if (createError.statusCode === 409) {
             errorMessage = "The email already exists in the system. Please use a different email.";
             return res.status(409).json({ 
                 message: "Failed to create user in Auth0", 
                 error: errorMessage 
             });
        }
        if (createError.message && createError.message.includes('PasswordStrengthError')) {
             errorMessage = "Password is too weak. Requires mixed case, numbers, and special characters.";
             return res.status(400).json({ message: "Failed to create user in Auth0", error: errorMessage });
        }
        
        return res.status(500).json({ message: "Failed to create user in Auth0", error: createError.message });
    }

    // 2. User creation succeeded. Attempt role assignment.
    try {
        // 🚨 FIX: The correct function call using the users object in the SDK
        await auth0.users.assignRoles({ id: newUser.user_id }, { roles: [roleId] });

        console.log(`✅ User ${newUser.user_id} created and role assigned.`);
        
        // Final success response
        res.status(201).json({ 
            message: "User successfully created and role assigned!", 
            user_id: newUser.user_id 
        });

    } catch (roleError) {
        // Handle errors in role assignment ONLY (e.g., missing M2M scope)
        console.error(`⚠️ Role assignment failed for user ${newUser.user_id}:`, roleError.message);
        
        let warningMessage = "User created successfully, but role assignment failed. Please verify 'update:users' scope on M2M.";
        
        // Return 201 (Success) but with a clear warning/error message about the role
        res.status(201).json({
            message: "User created successfully with warning.",
            user_id: newUser.user_id,
            warning: warningMessage,
            role_error_details: roleError.message 
        });
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`🚀 Server connected to Auth0 and listening on port ${PORT}`);
});