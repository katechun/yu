package migrations

import (
	"time"

	"github.com/go-gormigrate/gormigrate/v2"
	"gorm.io/gorm"
)

// Migrations returns the list of migrations to apply with gormigrate.
func Migrations() []*gormigrate.Migration {
	return []*gormigrate.Migration{
		{
			ID: "202410210001_create_users",
			Migrate: func(tx *gorm.DB) error {
				type User struct {
					ID        uint      `gorm:"primaryKey"`
					Email     string    `gorm:"uniqueIndex;size:255;not null"`
					Password  string    `gorm:"size:255;not null"`
					CreatedAt time.Time
					UpdatedAt time.Time
				}
				return tx.AutoMigrate(&User{})
			},
			Rollback: func(tx *gorm.DB) error {
				return tx.Migrator().DropTable("users")
			},
		},
	}
}
