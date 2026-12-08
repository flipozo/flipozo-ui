package feature_test

import (
	"net/url"
	"strconv"
	"testing"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestGuestsAreRedirectedFromAdminRoutes(t *testing.T) {
	client := tests.New(t)

	client.Get("/admin").AssertRedirect("/login")
	client.Get("/admin/users").AssertRedirect("/login")
}

func TestNonAdminIsForbiddenFromAdminDashboard(t *testing.T) {
	client := tests.New(t)
	viewer := client.Create(factories.User, func(u *models.User) {
		u.Role = "viewer"
	})

	client.ActingAs(&viewer).Get("/admin").AssertForbidden()
}

func TestAdminDashboardRendersWithStats(t *testing.T) {
	client := tests.New(t)
	admin := client.Create(factories.User, func(u *models.User) {
		u.Role = "admin"
		u.Status = "active"
	})
	client.Create(factories.User, func(u *models.User) {
		u.Role = "editor"
		u.Status = "pending"
	})

	client.ActingAs(&admin).
		Get("/admin").
		AssertOK().
		AssertInertia("Admin/Dashboard")
}

func TestAdminUsersCrudAndValidation(t *testing.T) {
	client := tests.New(t)
	admin := client.Create(factories.User, func(u *models.User) {
		u.Role = "admin"
		u.Status = "active"
	})
	target := client.Create(factories.User, func(u *models.User) {
		u.Name = "Searchable Target"
		u.Role = "editor"
		u.Status = "active"
	})

	// Index + search
	client.ActingAs(&admin).
		Get("/admin/users?search=Searchable&role=editor").
		AssertOK().
		AssertInertia("Admin/Users/Index")

	// Validation failure redirects back with errors
	client.WithoutRedirects().ActingAs(&admin).
		Post("/admin/users", url.Values{
			"name":     {""},
			"email":    {"not-an-email"},
			"role":     {"invalid"},
			"status":   {"active"},
			"password": {"123"},
		}).
		AssertStatus(302)

	// Valid store
	client.ActingAs(&admin).
		Post("/admin/users", url.Values{
			"name":     {"New Member"},
			"email":    {"newmember@example.com"},
			"role":     {"editor"},
			"status":   {"active"},
			"password": {"password123"},
		}).
		AssertRedirect("/admin/users")

	// Update
	targetID := strconv.FormatInt(target.ID, 10)
	client.ActingAs(&admin).
		Put("/admin/users/"+targetID, url.Values{
			"name":   {"Updated Target"},
			"email":  {target.Email},
			"role":   {"viewer"},
			"status": {"inactive"},
		}).
		AssertRedirect("/admin/users")

	// Delete another user succeeds
	client.ActingAs(&admin).
		Delete("/admin/users/" + targetID).
		AssertRedirect("/admin/users")
}
