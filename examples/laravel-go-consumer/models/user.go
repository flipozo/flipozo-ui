package models

import (
	"context"
	"strconv"
	"time"

	"go.laravel.com/auth"
)

type User struct {
	ID              int64      `json:"id"`
	Name            string     `json:"name"`
	Email           string     `json:"email"`
	Role            string     `json:"role" db:",default"`
	Status          string     `json:"status" db:",default"`
	EmailVerifiedAt *time.Time `json:"email_verified_at"`
	Password        string     `json:"-"`
	RememberToken   *string    `json:"-"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

func (u User) AuthIdentifier() string {
	return strconv.FormatInt(u.ID, 10)
}

func (u User) AuthPassword() string {
	return u.Password
}

func (u User) AuthRememberToken() string {
	if u.RememberToken == nil {
		return ""
	}
	return *u.RememberToken
}

func (u User) HasVerifiedEmail() bool {
	return u.EmailVerifiedAt != nil
}

func (u User) EmailForVerification() string {
	return u.Email
}

func CurrentUser(ctx context.Context) *User {
	return auth.User[User](ctx)
}

func ManageAdmin() auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		return auth.Allow(user.Role == "admin")
	}
}

func DeleteUser(target *User) auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		if user.Role != "admin" {
			return auth.Deny("Only administrators can delete users.")
		}
		if user.ID == target.ID {
			return auth.Deny("You cannot delete your own account.")
		}
		return auth.Allow(true)
	}
}
