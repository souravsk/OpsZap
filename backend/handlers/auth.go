package handlers

import (
    "encoding/json"
    "net/http"
    "time"

    "backend/models"

    "github.com/golang-jwt/jwt/v5"
    "gorm.io/gorm"
)

type AuthHandler struct {
    db        *gorm.DB
    jwtSecret string
}

type LoginRequest struct {
    Email    string `json:"email"`
    Password string `json:"password"`
}

type RegisterRequest struct {
    Email    string `json:"email"`
    Password string `json:"password"`
    Name     string `json:"name"`
    Role     string `json:"role,omitempty"`
}

func NewAuthHandler(db *gorm.DB, jwtSecret string) *AuthHandler {
    return &AuthHandler{
        db:        db,
        jwtSecret: jwtSecret,
    }
}

func (ah *AuthHandler) generateToken(user models.User) (string, error) {
    token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
        "user_id": user.ID,
        "email":   user.Email,
        "role":    user.Role,
        "exp":     time.Now().Add(time.Hour * 24).Unix(),
    })

    return token.SignedString([]byte(ah.jwtSecret))
}

func (ah *AuthHandler) Login(w http.ResponseWriter, r *http.Request) {
    var req LoginRequest
    if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
        http.Error(w, "Invalid request body", http.StatusBadRequest)
        return
    }

    var user models.User
    if err := ah.db.Where("email = ?", req.Email).First(&user).Error; err != nil {
        http.Error(w, "Invalid credentials", http.StatusUnauthorized)
        return
    }

    if err := user.CheckPassword(req.Password); err != nil {
        http.Error(w, "Invalid credentials", http.StatusUnauthorized)
        return
    }

    token, err := ah.generateToken(user)
    if err != nil {
        http.Error(w, "Failed to generate token", http.StatusInternalServerError)
        return
    }

    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(map[string]interface{}{
        "token": token,
        "user":  user,
    })
}

func (ah *AuthHandler) Register(w http.ResponseWriter, r *http.Request) {
    var req RegisterRequest
    if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
        http.Error(w, "Invalid request body", http.StatusBadRequest)
        return
    }

    user := models.User{
        Email: req.Email,
        Name:  req.Name,
        Role:  "user",
    }

    if req.Role != "" {
        user.Role = req.Role
    }

    if err := user.SetPassword(req.Password); err != nil {
        http.Error(w, "Failed to hash password", http.StatusInternalServerError)
        return
    }

    if err := ah.db.Create(&user).Error; err != nil {
        http.Error(w, "Email already exists", http.StatusConflict)
        return
    }

    token, err := ah.generateToken(user)
    if err != nil {
        http.Error(w, "Failed to generate token", http.StatusInternalServerError)
        return
    }

    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(map[string]interface{}{
        "token": token,
        "user":  user,
    })
}

func (ah *AuthHandler) Validate(w http.ResponseWriter, r *http.Request) {
    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(map[string]interface{}{
        "valid": true,
        "message": "Token is valid",
    })
}

func (ah *AuthHandler) GetUsers(w http.ResponseWriter, r *http.Request) {
    var users []models.User
    ah.db.Find(&users)

    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(users)
}
