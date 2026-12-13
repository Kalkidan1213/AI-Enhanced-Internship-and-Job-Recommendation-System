from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator


class YearField(models.PositiveSmallIntegerField):

    def __init__(self, *args, **kwargs):
        kwargs.setdefault(
            "validators",
            [
                MinValueValidator(1901),
                MaxValueValidator(2155)
            ]
        )
        super().__init__(*args, **kwargs)

    def db_type(self, connection):
        if connection.vendor == "mysql":
            return "year"

        return super().db_type(connection)


class MySQLTextField(models.TextField):

    def db_type(self, connection):
        if connection.vendor == "mysql":
            return "text"

        return super().db_type(connection)


class MySQLTimestampField(models.DateTimeField):

    def db_type(self, connection):
        if connection.vendor == "mysql":
            return "timestamp"

        return super().db_type(connection)
class MySQLEnumField(models.CharField):

    def db_type(self, connection):
        if connection.vendor == "mysql":
            values = [
                "'" + str(value).replace("'", "''") + "'"
                for value, label in self.choices
            ]

            return f"enum({', '.join(values)})"

        return super().db_type(connection)