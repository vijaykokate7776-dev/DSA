#include <stdio.h>

int main()
{
    int x = 0;
    int i, j, N = 4;

    for (i = 0; i < N; i++)
    {
        for (j = N; j > i; j--)
        {
            x = x + i + j;
        }
    }

    printf("x = %d\n", x);

    return 0;
}