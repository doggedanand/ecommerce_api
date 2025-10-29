// Import Mongoose
const mongoose = require("mongoose");
// Import bcrypt for password hashing
const bcrypt = require("bcrypt");
// Define the User schema structure
const userSchema = new mongoose.Schema(
    {
        // Store user's name
        name: { type: String, required: true },
        // Store user's email (unique)
        email: { type: String, required: true, unique: true },
        // Store hashed password
        password: { type: String, required: true },
        // Define user role 
        role: { type: String, enum: ["USER", "ADMIN"], default: "USER" },
        // Additional custom attributes
        attributes: { type: mongoose.Schema.Types.Mixed, default: {} },
    },
    { timestamps: true }
);
// Hash the password before saving the user document
userSchema.pre("save", async function (next) {
    // Skip hashing if password is not modified
    if (!this.isModified("password")) return next();
    try {
        // Generate a salt for hashing
        const salt = await bcrypt.genSalt(10);
        // Hash the password with the generated salt
        this.password = await bcrypt.hash(this.password, salt);
        // Proceed to the next middleware
        next();
    } catch (err) {
        // Pass any errors to the next middleware
        next(err);
    }
});
//Method to compare entered password with stored hash
userSchema.methods.matchPassword = async function (enteredPassword) {
    // Return true if passwords match
    return await bcrypt.compare(enteredPassword, this.password);
};
// Export the User model
module.exports = mongoose.model("User", userSchema);
