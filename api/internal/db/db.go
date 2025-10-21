package db

import (
	"database/sql"
	"fmt"
	"time"

	"gorm.io/driver/mysql"
	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

type Options struct {
	Driver          string
	DSN             string
	MaxOpenConns    int
	MaxIdleConns    int
	ConnMaxLifetime time.Duration
	LogLevel        logger.LogLevel
}

func Open(opts Options) (*gorm.DB, *sql.DB, error) {
	var (
		db  *gorm.DB
		err error
	)
	switch opts.Driver {
	case "mysql":
		db, err = gorm.Open(mysql.Open(opts.DSN), &gorm.Config{Logger: logger.Default.LogMode(opts.LogLevel)})
	case "sqlite", "sqlite3":
		db, err = gorm.Open(sqlite.Open(opts.DSN), &gorm.Config{Logger: logger.Default.LogMode(opts.LogLevel)})
	default:
		return nil, nil, fmt.Errorf("unsupported db driver: %s", opts.Driver)
	}
	if err != nil {
		return nil, nil, err
	}
	sqlDB, err := db.DB()
	if err != nil {
		return nil, nil, err
	}
	if opts.MaxOpenConns > 0 {
		sqlDB.SetMaxOpenConns(opts.MaxOpenConns)
	}
	if opts.MaxIdleConns > 0 {
		sqlDB.SetMaxIdleConns(opts.MaxIdleConns)
	}
	if opts.ConnMaxLifetime > 0 {
		sqlDB.SetConnMaxLifetime(opts.ConnMaxLifetime)
	}
	return db, sqlDB, nil
}
