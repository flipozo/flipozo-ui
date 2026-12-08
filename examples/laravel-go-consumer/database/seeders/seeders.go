package seeders

import (
	"context"

	laravel "go.laravel.com"

	"app/database/factories"
	"app/models"
)

var All = []laravel.Seeder{
	{Name: "database", Run: database},
}

func database(ctx context.Context) error {
	_, err := factories.User.Create(ctx, func(user *models.User) {
		user.Name = "Admin User"
		user.Email = "admin@example.com"
		user.Role = "admin"
		user.Status = "active"
	})
	if err != nil {
		return err
	}

	_, err = factories.User.CreateMany(ctx, 12)
	return err
}
