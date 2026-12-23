from rest_framework import serializers
from .models import Category, Task


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'description', 'created_at']
        read_only_fields = ['id', 'created_at']


class TaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = Task
        fields = [
            'id',
            'title',
            'description',
            'status',
            'priority',
            'due_date',
            'created_at',
            'category'
        ]
        read_only_fields = ['id', 'created_at']

    def validate_category(self, value):
        request = self.context.get('request')

        if value.user != request.user:
            raise serializers.ValidationError(
                "Você não pode utilizar uma categoria de outro usuário."
            )

        return value